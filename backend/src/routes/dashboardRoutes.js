
const express = require('express');
const router = express.Router();

// Import the security guards (middleware)
const { protect, authorize } = require('../middleware/authMiddleware');

// Import the controllers
const {
  getStudentDashboard,
  getTeacherDashboard,
  getAdminDashboard
} = require('../controllers/dashboardController');

// Apply the routes cleanly!
router.get('/student', protect, authorize('student'), getStudentDashboard);
router.get('/teacher', protect, authorize('teacher'), getTeacherDashboard);
router.get('/admin', protect, authorize('admin'), getAdminDashboard);

module.exports = router;