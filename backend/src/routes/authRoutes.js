const express = require('express');
const router = express.Router();
// Import verifyEmail
const { registerUser, loginUser, verifyEmail, forgotPassword, resetPassword, resendOtp } = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/verify-email', verifyEmail); // Add Verify Route
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/resend-otp', resendOtp);
module.exports = router;