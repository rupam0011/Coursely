const User = require('../models/User');
const Course = require('../models/Course');
const CourseProgress = require('../models/CourseProgress');

// @desc    Get Student Dashboard Data
// @route   GET /api/dashboard/student
// @access  Private (Student)
const getStudentDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'coursesEnrolled',
      populate: { path: 'instructor', select: 'name avatar' }
    });

    const progresses = await CourseProgress.find({ user: req.user.id });

    let completedCoursesCount = 0;
    let totalSecondsWatched = 0; 

    progresses.forEach(progress => {
      totalSecondsWatched += (progress.totalWatchTime || 0); 
      
      const course = user.coursesEnrolled.find(c => c._id.toString() === progress.course.toString());
      if (course && course.lessons.length > 0 && progress.completedLessons.length === course.lessons.length) {
        completedCoursesCount++;
      }
    });

    const totalHoursLearned = (totalSecondsWatched / 3600).toFixed(2);

    res.status(200).json({
      success: true,
      data: {
        enrolledCourses: user.coursesEnrolled,
        completedCourses: completedCoursesCount, 
        totalHoursLearned: Number(totalHoursLearned) 
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @desc    Get Teacher Dashboard Data with Real Stats
// @route   GET /api/dashboard/teacher
// @access  Private (Teacher)
const getTeacherDashboard = async (req, res) => {
  try {
    const instructorId = req.user.id;

    // 1. Fetch instructor's courses
    const myCourses = await Course.find({ instructor: instructorId });
    const myCourseIds = myCourses.map(course => course._id);

    // 2. Count Total Students (Unique students enrolled in any of your courses)
    const totalStudents = await User.countDocuments({
      coursesEnrolled: { $in: myCourseIds }
    });

    // 3. Calculate Total Revenue
    const enrollmentStats = await User.aggregate([
      { $match: { coursesEnrolled: { $in: myCourseIds } } },
      { $unwind: "$coursesEnrolled" },
      { $match: { "coursesEnrolled": { $in: myCourseIds } } },
      { $group: { _id: "$coursesEnrolled", count: { $sum: 1 } } }
    ]);

    let totalRevenue = 0;
    enrollmentStats.forEach(stat => {
      const course = myCourses.find(c => c._id.toString() === stat._id.toString());
      if (course) {
        totalRevenue += (course.price * stat.count);
      }
    });

    res.status(200).json({
      success: true,
      message: `Welcome to the Teacher Dashboard, Instructor ${req.user.name}!`,
      data: {
        myCourses,
        totalStudents,
        totalRevenue,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Admin Dashboard Data
// @route   GET /api/dashboard/admin
// @access  Private (Admin)
const getAdminDashboard = async (req, res) => {
  try {
    // 1. Count ALL Users
    const totalUsers = await User.countDocuments();

    // 2. Count ALL Courses
    const totalCourses = await Course.countDocuments();

    // 3. Calculate Global Platform Revenue
    const allCourses = await Course.find({});
    const enrollmentStats = await User.aggregate([
      { $unwind: "$coursesEnrolled" },
      { $group: { _id: "$coursesEnrolled", count: { $sum: 1 } } }
    ]);

    let totalRevenue = 0;
    enrollmentStats.forEach(stat => {
      const course = allCourses.find(c => c._id.toString() === stat._id.toString());
      if (course && course.price) {
        totalRevenue += (course.price * stat.count);
      }
    });

    res.status(200).json({
      success: true,
      message: `Welcome to the Super Admin Dashboard!`,
      data: {
        totalUsers,
        totalCourses,
        totalRevenue,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudentDashboard,
  getTeacherDashboard,
  getAdminDashboard
};