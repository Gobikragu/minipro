const User = require('../models/User');
const Task = require('../models/Task');
const Attendance = require('../models/Attendance');

// @route   GET /api/dashboard/admin
// @access  Admin
exports.getAdminStats = async (req, res) => {
  try {
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    const activeEmployees = await User.countDocuments({ role: 'employee', status: 'Active' });
    const onLeave = await User.countDocuments({ role: 'employee', status: 'On Leave' });

    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: 'Pending' });
    const inProgressTasks = await Task.countDocuments({ status: 'In Progress' });
    const completedTasks = await Task.countDocuments({ status: 'Completed' });

    const avgPerf = await User.aggregate([
      { $match: { role: 'employee' } },
      { $group: { _id: null, avg: { $avg: '$performance' } } }
    ]);

    const topPerformers = await User.find({ role: 'employee' })
      .sort({ performance: -1 })
      .limit(5)
      .select('name avatar department performance employeeId');

    const deptDistribution = await User.aggregate([
      { $match: { role: 'employee' } },
      { $group: { _id: '$department', count: { $sum: 1 }, avgPerformance: { $avg: '$performance' } } },
      { $sort: { count: -1 } }
    ]);

    const recentEmployees = await User.find({ role: 'employee' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name avatar department designation status performance employeeId');

    const recentTasks = await Task.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('assignedTo', 'name avatar')
      .select('title priority status deadline department');

    res.json({
      success: true,
      stats: {
        totalEmployees, activeEmployees, onLeave,
        totalTasks, pendingTasks, inProgressTasks, completedTasks,
        avgPerformance: Math.round(avgPerf[0]?.avg || 0),
      },
      topPerformers,
      deptDistribution,
      recentEmployees,
      recentTasks,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   GET /api/dashboard/employee
// @access  Employee
exports.getEmployeeStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const totalTasks = await Task.countDocuments({ assignedTo: userId });
    const completedTasks = await Task.countDocuments({ assignedTo: userId, status: 'Completed' });
    const pendingTasks = await Task.countDocuments({ assignedTo: userId, status: 'Pending' });
    const inProgressTasks = await Task.countDocuments({ assignedTo: userId, status: 'In Progress' });

    const recentTasks = await Task.find({ assignedTo: userId })
      .sort({ createdAt: -1 })
      .limit(5);

    // This month attendance
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const attendance = await Attendance.find({
      employee: userId,
      date: { $gte: start, $lte: end }
    }).sort({ date: 1 });

    const presentDays = attendance.filter(a => a.status === 'Present').length;

    const employee = await User.findById(userId).populate('manager', 'name email designation');

    res.json({
      success: true,
      stats: { totalTasks, completedTasks, pendingTasks, inProgressTasks, presentDays },
      recentTasks,
      attendance,
      employee,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
