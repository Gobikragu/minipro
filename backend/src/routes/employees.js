const express = require('express');
const router = express.Router();
const { getAllEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee, updatePerformance } = require('../controllers/employeeController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, getAllEmployees);
router.post('/', protect, adminOnly, createEmployee);
router.get('/:id', protect, getEmployeeById);
router.put('/:id', protect, adminOnly, updateEmployee);
router.delete('/:id', protect, adminOnly, deleteEmployee);
router.put('/:id/performance', protect, adminOnly, updatePerformance);

module.exports = router;
