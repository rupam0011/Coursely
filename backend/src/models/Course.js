// src/models/Course.js
const mongoose = require("mongoose");

// We create a sub-schema for individual video lessons
const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Please add a lesson title"],
  },
  videoUrl: {
    type: String, // We will save the Cloudinary secure_url here later
    required: [true, "Please add a video URL"],
  },
  duration: {
    type: String, // Optional: to show students how long the video is
  },
});

// The main Course Schema
const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please add a course title"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    price: {
      type: Number,
      required: [true, "Please add a price. Set 0 for free."],
      default: 0,
    },
    category: {
      type: String, 
      required: [true, "Please select a category"],
    },
    specialization: {
      type: String,
      required: [true, "Please select a specialization"],
    },
    thumbnail: {
      type: String, // We will save the Cloudinary image URL here later
      default: "no-photo.jpg",
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // This links the course directly to the Teacher who created it
      required: true,
    },
    lessons: [lessonSchema], // Array of lessons using the sub-schema above
    isPublished: {
      type: Boolean,
      default: false, // Teachers can save as draft, or Admins must approve before it goes live
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Course", courseSchema);
