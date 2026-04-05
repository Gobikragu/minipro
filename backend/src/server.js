require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'https://minipro-omega.vercel.app', /\.vercel\.app$/]
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (dev)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// Routes
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/employees',  require('./routes/employees'));
app.use('/api/tasks',      require('./routes/tasks'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/dashboard',  require('./routes/dashboard'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'PerformOS API is running 🚀', timestamp: new Date() });
});
app.get('/api/seed', async (req, res) => {
  try {
    const User = require('./models/User');
    await User.deleteMany({});
    const admin = new User({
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
    await admin.save();
    res.json({ success: true, message: 'Admin created! Email: admin@performos.com | Password: Admin@123' });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});
// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 PerformOS API running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health\n`);
});