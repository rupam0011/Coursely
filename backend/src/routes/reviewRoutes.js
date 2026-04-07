// src/routes/reviewRoutes.js
const express = require('express');
// mergeParams: true is required because we are capturing the :courseId from the parent route
const router = express.Router({ mergeParams: true }); 

const { getCourseReviews, addReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getCourseReviews);
router.post('/', protect, authorize('student'), addReview);

module.exports = router;