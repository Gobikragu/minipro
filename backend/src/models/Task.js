const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  taskId: { type: String, unique: true },
  title: { type: String, required: [true, 'Task title is required'], trim: true },
  description: { type: String, default: '' },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Must assign task to an employee'],
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  department: {
    type: String,
    enum: ['Engineering', 'Marketing', 'HR', 'Finance', 'Operations'],
    required: true,
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium',
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Pending',
  },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  deadline: { type: Date, required: [true, 'Deadline is required'] },
  completedAt: { type: Date, default: null },
}, { timestamps: true });

// Auto-generate taskId
TaskSchema.pre('save', async function (next) {
  if (this.isNew && !this.taskId) {
    const count = await mongoose.model('Task').countDocuments();
    this.taskId = `T${String(count + 1).padStart(3, '0')}`;
  }
  if (this.status === 'Completed' && !this.completedAt) {
    this.completedAt = new Date();
    this.progress = 100;
  }
  next();
});

module.exports = mongoose.model('Task', TaskSchema);
