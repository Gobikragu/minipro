const express = require('express');
const router = express.Router();
const { getTasks, getTaskById, createTask, updateTask, deleteTask, getTaskStats } = require('../controllers/taskController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/stats/summary', protect, adminOnly, getTaskStats);
router.get('/', protect, getTasks);
router.post('/', protect, adminOnly, createTask);
router.get('/:id', protect, getTaskById);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, adminOnly, deleteTask);

module.exports = router;
