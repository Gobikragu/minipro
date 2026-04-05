const Task = require('../models/Task');
const User = require('../models/User');

// @route   GET /api/tasks
// @access  Admin = all tasks | Employee = own tasks
exports.getTasks = async (req, res) => {
  try {
    const { status, priority, dept, page = 1, limit = 20 } = req.query;
    const query = {};

    if (req.user.role === 'employee') {
      query.assignedTo = req.user._id;
    }
    if (status && status !== 'All') query.status = status;
    if (priority && priority !== 'All') query.priority = priority;
    if (dept && dept !== 'All') query.department = dept;

    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name avatar department employeeId')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   GET /api/tasks/:id
// @access  Admin or assignee
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name avatar department email employeeId')
      .populate('assignedBy', 'name email');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    if (req.user.role === 'employee' && task.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   POST /api/tasks
// @access  Admin
exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, department, priority, deadline } = req.body;

    const employee = await User.findById(assignedTo);
    if (!employee || employee.role !== 'employee') {
      return res.status(400).json({ success: false, message: 'Invalid employee' });
    }

    const task = await Task.create({
      title, description,
      assignedTo, assignedBy: req.user._id,
      department: department || employee.department,
      priority, deadline,
    });

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name avatar department employeeId')
      .populate('assignedBy', 'name');

    res.status(201).json({ success: true, message: 'Task assigned successfully', task: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   PUT /api/tasks/:id
// @access  Admin = full update | Employee = status/progress only
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    if (req.user.role === 'employee') {
      if (task.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
      // Employee can only update status and progress
      const { status, progress } = req.body;
      if (status) task.status = status;
      if (progress !== undefined) task.progress = progress;
      if (status === 'Completed') { task.progress = 100; task.completedAt = new Date(); }
    } else {
      // Admin can update everything
      const { title, description, assignedTo, department, priority, status, deadline, progress } = req.body;
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (assignedTo) task.assignedTo = assignedTo;
      if (department) task.department = department;
      if (priority) task.priority = priority;
      if (status) task.status = status;
      if (deadline) task.deadline = deadline;
      if (progress !== undefined) task.progress = progress;
      if (status === 'Completed') { task.progress = 100; task.completedAt = new Date(); }
    }

    await task.save();
    const updated = await Task.findById(task._id)
      .populate('assignedTo', 'name avatar department employeeId')
      .populate('assignedBy', 'name');
    res.json({ success: true, message: 'Task updated', task: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   DELETE /api/tasks/:id
// @access  Admin
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route   GET /api/tasks/stats/summary
// @access  Admin
exports.getTaskStats = async (req, res) => {
  try {
    const stats = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const priorityStats = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    const deptStats = await Task.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);
    res.json({ success: true, stats, priorityStats, deptStats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
