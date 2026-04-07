// src/models/CourseProgress.js
const mongoose = require('mongoose');

const courseProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    // We will store the IDs of the specific video lessons they have finished
    completedLessons: [
      {
        type: mongoose.Schema.Types.ObjectId
      }
    ],
    // --- NEW: Track accurate watch time ---
    totalWatchTime: {
      type: Number,
      default: 0 // Stored in seconds
    }
  },
  { timestamps: true }
);

// Ensure a student only has ONE progress document per course
courseProgressSchema.index({ user: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('CourseProgress', courseProgressSchema);