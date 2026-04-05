require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Task = require('../models/Task');
const Attendance = require('../models/Attendance');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ MongoDB connected for seeding');
};

const seedData = async () => {
  await connectDB();

  // Clear existing
  await User.deleteMany({});
  await Task.deleteMany({});
  await Attendance.deleteMany({});
  console.log('🗑️  Cleared existing data');

  // Create Admin
  const admin = await User.create({
    name: 'System Administrator',
    email: 'admin@performos.com',
    password: 'Admin@123',
    role: 'admin',
    department: 'Engineering',
    designation: 'Administrator',
    status: 'Active',
    performance: 100,
    avatar: 'SA',
  });
  console.log('👑 Admin created: admin@performos.com / Admin@123');

  // Create Employees
  const employeesData = [
    { name: 'Arjun Patel',    email: 'arjun@performos.com',    department: 'Engineering', designation: 'Software Engineer',    performance: 94 },
    { name: 'Priya Sharma',   email: 'priya@performos.com',    department: 'Marketing',   designation: 'Marketing Manager',    performance: 88 },
    { name: 'John Doe',       email: 'john@performos.com',     department: 'HR',          designation: 'HR Engineer',           performance: 76, status: 'On Leave' },
    { name: 'Sneha Nair',     email: 'sneha@performos.com',    department: 'Finance',     designation: 'Financial Analyst',     performance: 91 },
    { name: 'Ravi Kumar',     email: 'ravi@performos.com',     department: 'Engineering', designation: 'DevOps Engineer',       performance: 85 },
    { name: 'Meera Iyer',     email: 'meera@performos.com',    department: 'Operations',  designation: 'Operations Lead',       performance: 62, status: 'Inactive' },
    { name: 'Karan Singh',    email: 'karan@performos.com',    department: 'Engineering', designation: 'Frontend Developer',    performance: 89 },
    { name: 'Divya Reddy',    email: 'divya@performos.com',    department: 'Marketing',   designation: 'Content Strategist',    performance: 78 },
  ];

  const employees = await Promise.all(employeesData.map(e =>
    User.create({ ...e, password: 'Employee@123', role: 'employee', status: e.status || 'Active' })
  ));
  console.log(`👥 ${employees.length} employees created: password = Employee@123`);

  // Create Tasks
  const tasksData = [
    { title: 'Implement Analytics Feature', description: 'Build interactive charts', assignedTo: employees[0]._id, department: 'Engineering', priority: 'High', deadline: new Date('2025-03-15'), status: 'In Progress', progress: 65 },
    { title: 'Q1 Marketing Report',         description: 'Compile Q1 metrics',       assignedTo: employees[1]._id, department: 'Marketing',   priority: 'Medium', deadline: new Date('2025-03-20'), status: 'Pending', progress: 0 },
    { title: 'Infrastructure Upgrade',      description: 'Upgrade server infra',     assignedTo: employees[4]._id, department: 'Engineering', priority: 'High', deadline: new Date('2025-03-10'), status: 'Completed', progress: 100 },
    { title: 'Financial Audit Prep',        description: 'Prepare audit documents',  assignedTo: employees[3]._id, department: 'Finance',     priority: 'Critical', deadline: new Date('2025-03-08'), status: 'In Progress', progress: 40 },
    { title: 'Onboarding Redesign',         description: 'Redesign onboarding flow', assignedTo: employees[2]._id, department: 'HR',          priority: 'Low', deadline: new Date('2025-04-01'), status: 'Pending', progress: 0 },
    { title: 'Performance Optimization',    description: 'Reduce bundle size',       assignedTo: employees[6]._id, department: 'Engineering', priority: 'Critical', deadline: new Date('2025-03-12'), status: 'Completed', progress: 100 },
    { title: 'Update User Interface',       description: 'Redesign navigation',      assignedTo: employees[6]._id, department: 'Engineering', priority: 'Medium', deadline: new Date('2025-03-25'), status: 'In Progress', progress: 40 },
    { title: 'Content Calendar Q2',         description: 'Plan Q2 content strategy', assignedTo: employees[7]._id, department: 'Marketing',   priority: 'Medium', deadline: new Date('2025-04-01'), status: 'Pending', progress: 0 },
  ];

  await Promise.all(tasksData.map(t => Task.create({ ...t, assignedBy: admin._id })));
  console.log(`📋 ${tasksData.length} tasks created`);

  // Create sample attendance for this week
  const today = new Date();
  const weekDays = [-4, -3, -2, -1, 0];
  for (const emp of employees.slice(0, 4)) {
    for (const offset of weekDays) {
      const date = new Date(today);
      date.setDate(today.getDate() + offset);
      date.setHours(0, 0, 0, 0);
      const dayOfWeek = date.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;
      await Attendance.create({
        employee: emp._id,
        date,
        checkIn: '09:00',
        checkOut: '18:00',
        hoursWorked: 9,
        status: 'Present',
      });
    }
  }
  console.log('📅 Sample attendance created');

  console.log('\n🎉 Seed complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👑 Admin login:    admin@performos.com  /  Admin@123');
  console.log('👤 Employee login: karan@performos.com  /  Employee@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  process.exit(0);
};

seedData().catch(err => { console.error(err); process.exit(1); });
