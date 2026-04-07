// src/controllers/courseController.js
const Course = require("../models/Course");
const { uploadOnCloudinary } = require('../utils/cloudinary');

// @desc    Get all published courses
// @route   GET /api/courses
// @access  Public (Anyone can browse courses)
const getCourses = async (req, res) => {
  try {
    // We only want to show courses that are published
    // We also use .populate() to get the instructor's name instead of just their ID
    const courses = await Course.find({ isPublished: true }).populate(
      "instructor",
      "name email",
    );

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a single course by ID
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      "instructor",
      "name email",
    );

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Teacher & Admin only)
const createCourse = async (req, res) => {
  try {
    // 1. Get course data from the request body
   const { title, description, price, category, specialization } = req.body;

    // 2. Add the logged-in user's ID as the instructor
    // (This comes from your authMiddleware!)
    const courseData = {
      title,
      description,
      price,
      category,        
      specialization, 
      instructor: req.user._id,
    };

    // 3. Save to database
    const course = await Course.create(courseData);

    res.status(201).json({
      success: true,
      message: "Course created successfully as a draft.",
      data: course,
    });
  } catch (error) {
    // This will now show you EXACTLY which field failed validation
    res.status(400).json({ message: error.message }); 
  }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private (Teacher & Admin)
const updateCourse = async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Security Check: Make sure the logged-in user is the course creator OR an Admin
    if (
      course.instructor.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this course" });
    }

    course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true, // Returns the updated document
      runValidators: true, // Ensures Mongoose schema rules are still applied
    });

    res.status(200).json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private (Teacher & Admin)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Security Check: Make sure the logged-in user is the course creator OR an Admin
    if (
      course.instructor.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this course" });
    }

    await course.deleteOne();

    res
      .status(200)
      .json({ success: true, message: "Course removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @desc    Upload course thumbnail
// @route   PUT /api/courses/:id/thumbnail
// @access  Private (Teacher & Admin)
const uploadCourseThumbnail = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Security Check: Ensure the logged-in user owns this course
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this course' });
    }

    // Check if a file was actually provided in the request
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image file' });
    }

    // Upload the local temp file to Cloudinary
    const cloudinaryResponse = await uploadOnCloudinary(req.file.path);

    if (!cloudinaryResponse) {
      return res.status(500).json({ message: 'Error uploading image to Cloudinary' });
    }

    // Update the course document with the Cloudinary secure URL
    course.thumbnail = cloudinaryResponse.secure_url;
    await course.save();

    res.status(200).json({
      success: true,
      message: 'Thumbnail uploaded successfully',
      data: course
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a video lesson to a course
// @route   POST /api/courses/:id/lessons
// @access  Private (Teacher & Admin)
const addLessonToCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Security Check: Ensure the logged-in user owns this course
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to add lessons to this course' });
    }

    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Please provide a lesson title' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a video file' });
    }

    // Upload the video to Cloudinary
    // (Our cloudinary.js utility uses resource_type: "auto", which automatically handles videos!)
    const cloudinaryResponse = await uploadOnCloudinary(req.file.path);

    if (!cloudinaryResponse) {
      return res.status(500).json({ message: 'Error uploading video to Cloudinary' });
    }

    // Create the lesson object
    const newLesson = {
      title,
      videoUrl: cloudinaryResponse.secure_url
    };

    // Push the new lesson into the course's lessons array
    course.lessons.push(newLesson);
    
    // Save the updated course
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Lesson added successfully',
      data: course
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get course content (videos) for enrolled students
// @route   GET /api/courses/:id/watch
// @access  Private (Student, Teacher, Admin)
const getCourseContent = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // SECURITY CHECK: Who is trying to watch this?
    const isStudentEnrolled = req.user.coursesEnrolled && req.user.coursesEnrolled.includes(course._id);
    const isCourseCreator = course.instructor.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    // If they are NOT enrolled, NOT the creator, and NOT an admin, kick them out!
    if (!isStudentEnrolled && !isCourseCreator && !isAdmin) {
      return res.status(403).json({ message: 'You must enroll in this course to watch the videos' });
    }

    // If they pass the check, send them the full course including the lessons array (video URLs)
    res.status(200).json({
      success: true,
      data: course
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


module.exports = { getCourses, getCourseById, createCourse, updateCourse, deleteCourse, uploadCourseThumbnail, addLessonToCourse, getCourseContent };
