// src/controllers/reviewController.js
const Review = require('../models/Review');
const Course = require('../models/Course');
const User = require('../models/User');

// @desc    Get all reviews for a specific course
// @route   GET /api/courses/:courseId/reviews
// @access  Public
const getCourseReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ course: req.params.courseId }).populate({
      path: 'user',
      select: 'name' // Only show the reviewer's name, not their email or password
    });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a review
// @route   POST /api/courses/:courseId/reviews
// @access  Private (Student)
const addReview = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    
    // 1. Check if the course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // 2. Check if the user is actually enrolled
    const user = await User.findById(req.user.id);
    if (!user.coursesEnrolled.includes(courseId)) {
      return res.status(403).json({ message: 'You must be enrolled in this course to leave a review' });
    }

    // 3. Attach the course and user IDs to the request body
    req.body.course = courseId;
    req.body.user = req.user.id;

    // 4. Create the review
    const review = await Review.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: review
    });

  } catch (error) {
    // Catch the duplicate review error thrown by our unique index
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already reviewed this course' });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCourseReviews, addReview };