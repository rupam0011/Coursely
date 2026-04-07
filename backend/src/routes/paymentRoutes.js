// src/routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, razorpayWebhook } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Both routes require the user to be logged in as a student
router.post('/create-order', protect, authorize('student'), createOrder);
router.post('/verify', protect, authorize('student'), verifyPayment);
router.post('/webhook', razorpayWebhook);
module.exports = router;