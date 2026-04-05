const User = require('../models/User');
const Task = require('../models/Task');

// @route   GET /api/employees
// @access  Admin
exports.getAllEmployees = async (req, res) => {
  try {
    const { dept, status, search, page = 1, limit = 20 } = req.query;
    const query = { role: 'employee' };
    if (dept && dept !== 'All') query.department = dept;
    if (status && status !== 'All') query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const employees = await User.find(query)
      .populate('manager', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Attach task count
    const employeesWithTasks = await Promise.all(
      employees.map(async (emp) => {
        const taskCount = await Task.countDocuments({ assignedTo: emp._id });
        const completedCount = await Task.countDocuments({ assignedTo: emp._id, status: 'Completed' });
        return { ...emp.toObject(), taskCount, completedCount };
      })
    );

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      employees: employeesWithTasks,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   GET /api/employees/:id
// @access  Admin or self
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id).populate('manager', 'name email designation');
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    // Only admin or the employee themselves
    if (req.user.role !== 'admin' && req.user._id.toString() !== employee._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const tasks = await Task.find({ assignedTo: employee._id }).sort({ createdAt: -1 });
    res.json({ success: true, employee, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   POST /api/employees
// @access  Admin
exports.createEmployee = async (req, res) => {
  try {
    const { name, email, password, department, designation, status, manager } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already in use' });

    const employee = await User.create({
      name, email,
      password: password || 'Password@123',  // default password
      role: 'employee',
      department, designation, status,
      manager: manager || null,
    });

    res.status(201).json({ success: true, message: 'Employee created successfully', employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   PUT /api/employees/:id
// @access  Admin
exports.updateEmployee = async (req, res) => {
  try {
    const { name, email, password, department, designation, status, performance, manager } = req.body;
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    // Update fields
    if (name)        employee.name        = name;
    if (email)       employee.email       = email;
    if (department)  employee.department  = department;
    if (designation) employee.designation = designation;
    if (status)      employee.status      = status;
    if (performance !== undefined) employee.performance = performance;
    if (manager)     employee.manager     = manager;

    // Only update password if a new one is provided
    if (password && password.trim().length >= 6) {
      employee.password = password; // pre-save hook will hash it
    }

    await employee.save();
    res.json({ success: true, message: 'Employee updated', employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   DELETE /api/employees/:id
// @access  Admin
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
    if (employee.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot delete admin' });
    await Task.updateMany({ assignedTo: employee._id }, { status: 'Cancelled' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Employee deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   PUT /api/employees/:id/performance
// @access  Admin
exports.updatePerformance = async (req, res) => {
  try {
    const { performance } = req.body;
    if (performance < 0 || performance > 100) {
      return res.status(400).json({ success: false, message: 'Performance must be 0-100' });
    }
    const employee = await User.findByIdAndUpdate(
      req.params.id,
      { performance },
      { new: true }
    );
    res.json({ success: true, message: 'Performance updated', employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};