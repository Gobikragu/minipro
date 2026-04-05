const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    unique: true,
    sparse: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['admin', 'employee'],
    default: 'employee',
  },
  department: {
    type: String,
    enum: ['Engineering', 'Marketing', 'HR', 'Finance', 'Operations'],
    default: 'Engineering',
  },
  designation: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'On Leave'],
    default: 'Active',
  },
  performance: { type: Number, default: 75, min: 0, max: 100 },
  avatar: { type: String, default: '' },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  joinedDate: { type: Date, default: Date.now },
}, { timestamps: true });

// Hash password before save
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Generate unique employeeId — finds highest existing number and increments
UserSchema.pre('save', async function (next) {
  if (this.isNew && this.role === 'employee' && !this.employeeId) {
    try {
      // Find all existing employee IDs and pick the max number
      const allEmps = await mongoose.model('User')
        .find({ role: 'employee', employeeId: { $exists: true, $ne: null } })
        .select('employeeId');

      let maxNum = 0;
      allEmps.forEach(emp => {
        const num = parseInt((emp.employeeId || '').replace('EMP', ''), 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      });

      this.employeeId = 'EMP' + String(maxNum + 1).padStart(3, '0');
    } catch (e) {
      // Fallback to timestamp-based ID
      this.employeeId = 'EMP' + Date.now().toString().slice(-6);
    }

    if (!this.avatar) {
      this.avatar = this.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
  }
  next();
});

// Compare password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);