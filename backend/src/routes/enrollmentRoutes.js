// src/routes/enrollmentRoutes.js
const express = require('express');
const router = express.Router();
const { enrollInCourse } = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Route to enroll in a course
router.post('/:courseId', protect, authorize('student'), enrollInCourse);

module.exports = router;