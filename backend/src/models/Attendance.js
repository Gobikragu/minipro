const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: { type: Date, required: true },
  checkIn: { type: String, default: null },
  checkOut: { type: String, default: null },
  hoursWorked: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Leave', 'Weekend', 'Holiday'],
    default: 'Absent',
  },
  note: { type: String, default: '' },
}, { timestamps: true });

// Compound unique index: one record per employee per day
AttendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
