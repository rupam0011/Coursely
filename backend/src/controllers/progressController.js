// src/controllers/progressController.js
const CourseProgress = require('../models/CourseProgress');
const Course = require('../models/Course');
const User = require('../models/User');

// @desc    Mark a specific lesson as completed
// @route   POST /api/courses/:courseId/lessons/:lessonId/complete
// @access  Private (Student)
const markLessonComplete = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;

    // 1. Verify the student is actually enrolled
    const user = await User.findById(req.user.id);
    if (!user.coursesEnrolled.includes(courseId)) {
      return res.status(403).json({ message: 'You must be enrolled to track progress' });
    }

    // 2. Find their existing progress document, or create a new one if it's their first video
    let progress = await CourseProgress.findOne({ user: req.user.id, course: courseId });

    if (!progress) {
      // First time completing a video in this course
      progress = await CourseProgress.create({
        user: req.user.id,
        course: courseId,
        completedLessons: [lessonId]
      });
    } else {
      // If they already have a progress doc, just add this lesson if it's not already there
      if (!progress.completedLessons.includes(lessonId)) {
        progress.completedLessons.push(lessonId);
        await progress.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Lesson marked as complete',
      data: progress
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a student's progress for a course
// @route   GET /api/courses/:courseId/progress
// @access  Private (Student)
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;

    const progress = await CourseProgress.findOne({ user: req.user.id, course: courseId });

    // If no progress document exists yet, it means they haven't watched anything (0%)
    if (!progress) {
      return res.status(200).json({
        success: true,
        data: { completedLessons: [] }
      });
    }

    res.status(200).json({
      success: true,
      data: progress
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update video watch time
// @route   PUT /api/courses/:courseId/progress/time
// @access  Private (Student)
const updateWatchTime = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { seconds } = req.body; // e.g., 10

    // Find the progress document, or create it if it's the student's first time watching
    let progress = await CourseProgress.findOne({ user: req.user.id, course: courseId });

    if (!progress) {
      progress = await CourseProgress.create({
        user: req.user.id,
        course: courseId,
        totalWatchTime: seconds
      });
    } else {
      progress.totalWatchTime += seconds;
      await progress.save();
    }

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { markLessonComplete, getCourseProgress, updateWatchTime };