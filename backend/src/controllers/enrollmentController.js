// src/controllers/enrollmentController.js
const User = require('../models/User');
const Course = require('../models/Course');

// @desc    Enroll a student in a course
// @route   POST /api/enrollments/:courseId
// @access  Private (Student only)
const enrollInCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId;

    // 1. Check if the course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // 2. Get the logged-in student
    const user = await User.findById(req.user.id);

    // 3. Check if the student is already enrolled
    if (user.coursesEnrolled.includes(courseId)) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }

    // Note: If this was a paid course, we would verify the Stripe/Razorpay payment right here 
    // before pushing the course ID. For now, we will process it as a free enrollment.

    // 4. Add the course to the student's enrolled list
    user.coursesEnrolled.push(courseId);
    await user.save();

    res.status(200).json({
      success: true,
      message: `Successfully enrolled in ${course.title}!`,
      enrolledCourses: user.coursesEnrolled
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { enrollInCourse };