// src/routes/courseRoutes.js
const express = require('express');
const router = express.Router();
const reviewRouter = require('./reviewRoutes');
const { 
  getCourses, 
  getCourseById, 
  createCourse, 
  updateCourse,
  deleteCourse,
  uploadCourseThumbnail,
  addLessonToCourse,
  getCourseContent
} = require('../controllers/courseController');

const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/multer');
const { getCourseProgress, markLessonComplete, updateWatchTime } = require('../controllers/progressController');
// Public routes (Students browsing)
router.get('/', getCourses);
router.get('/:id', getCourseById);

// Protected routes (Teachers creating content)
// Notice how we pass BOTH 'teacher' and 'admin' into authorize()
router.post('/', protect, authorize('teacher', 'admin'), createCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse)
router.put('/:id/thumbnail', protect, authorize('teacher', 'admin'), upload.single('thumbnail'), uploadCourseThumbnail);
router.post('/:id/lessons', protect, authorize('teacher', 'admin'), upload.single('video'), addLessonToCourse);
router.get('/:id/watch', protect, authorize('student', 'teacher', 'admin'), getCourseContent);

router.post('/:courseId/lessons/:lessonId/complete', protect, authorize('student'), markLessonComplete);
router.get('/:courseId/progress', protect, authorize('student'), getCourseProgress);
router.use('/:courseId/reviews', reviewRouter);
router.put('/:courseId/progress/time', protect, authorize('student'), updateWatchTime);
module.exports = router;