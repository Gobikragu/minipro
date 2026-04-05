const express = require('express');
const router = express.Router();
const { getAdminStats, getEmployeeStats } = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/admin', protect, adminOnly, getAdminStats);
router.get('/employee', protect, getEmployeeStats);

module.exports = router;
