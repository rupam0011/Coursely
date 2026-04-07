const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

// --- NEW: Professional HTML Email Template Generator ---
const generateEmailTemplate = (otp, title, description) => `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #eaeaea; border-radius: 16px; background-color: #ffffff;">
    <div style="text-align: center; padding-bottom: 20px; border-bottom: 2px solid #f3f4f6;">
      <h2 style="color: #7F56D9; margin: 0; font-size: 28px; letter-spacing: -0.5px;">Coursely</h2>
    </div>
    
    <div style="padding: 40px 20px; text-align: center;">
      <h1 style="color: #101828; font-size: 24px; margin-bottom: 12px;">${title}</h1>
      <p style="color: #667085; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">
        ${description}
      </p>
      
      <div style="background-color: #F4EBFF; border: 1px solid #E9D7FE; border-radius: 12px; padding: 24px; margin: 0 auto; max-width: 320px; box-shadow: 0 4px 6px -1px rgba(127, 86, 217, 0.1);">
        <span style="font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #7F56D9; display: block;">${otp}</span>
      </div>
      
      <p style="color: #ef4444; font-size: 14px; font-weight: 600; margin-top: 32px;">
        ⏳ This code will expire in 10 minutes.
      </p>
    </div>
    
    <div style="text-align: center; padding-top: 24px; border-top: 2px solid #f3f4f6; color: #9ca3af; font-size: 12px; line-height: 1.5;">
      <p style="margin-bottom: 8px;">If you didn't request this code, you can safely ignore this email.</p>
      <p>&copy; ${new Date().getFullYear()} Coursely Education. All rights reserved.</p>
    </div>
  </div>
`;

// Generate JWT Token Helper
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register new user & send OTP
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpire = Date.now() + 10 * 60 * 1000; 

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'student',
      otp,
      otpExpire,
    });

    if (user) {
      try {
        await sendEmail({
          email: user.email,
          subject: 'Email Verification OTP',
          message: `Your verification code is: ${otp}. It will expire in 10 minutes.`,
          // --- INJECT HTML HERE ---
          html: generateEmailTemplate(
            otp, 
            'Verify Your Email', 
            `Hi ${user.name}, welcome to Coursely! Please use the verification code below to complete your registration.`
          ),
        });

        res.status(201).json({
          message: 'Registration successful! Please check your email for the OTP.',
          email: user.email
        });
      } catch (error) {
        user.otp = undefined;
        user.otpExpire = undefined;
        await user.save();
        return res.status(500).json({ message: 'Email could not be sent' });
      }
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify OTP & Issue Token
// @route   POST /api/auth/verify-email
// @access  Public
const verifyEmail = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'User is already verified' });
    if (user.otp !== otp || user.otpExpire < Date.now()) return res.status(400).json({ message: 'Invalid or expired OTP' });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    res.status(200).json({
      message: 'Email verified successfully!',
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role), 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Resend OTP for unverified user
// @route   POST /api/auth/resend-otp
// @access  Public
const resendOtp = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'User is already verified' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpire = Date.now() + 10 * 60 * 1000; // 10 mins

    user.otp = otp;
    user.otpExpire = otpExpire;
    await user.save();

    await sendEmail({
      email: user.email,
      subject: 'New Verification Code',
      message: `Your new verification code is: ${otp}\nThis code will expire in 10 minutes.`,
      // --- INJECT HTML HERE ---
      html: generateEmailTemplate(
        otp, 
        'New Verification Code', 
        'You requested a new verification code. Please use the code below to verify your account.'
      ),
    });

    res.status(200).json({ success: true, message: 'New OTP sent successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      if (!user.isVerified) {
        return res.status(401).json({ message: 'Please verify your email first' });
      }

      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send OTP for password reset
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpire = Date.now() + 10 * 60 * 1000; // 10 mins

    user.otp = otp;
    user.otpExpire = otpExpire;
    await user.save();

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset OTP',
        message: `Your password reset code is: ${otp}. It will expire in 10 minutes.`,
        // --- INJECT HTML HERE ---
        html: generateEmailTemplate(
          otp, 
          'Reset Your Password', 
          'We received a request to reset the password for your account. Use the code below to set a new password.'
        ),
      });

      res.status(200).json({ message: 'Password reset OTP sent to email' });
    } catch (error) {
      user.otp = undefined;
      user.otpExpire = undefined;
      await user.save();
      return res.status(500).json({ message: 'Email could not be sent' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset password using OTP
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.otp !== otp || user.otpExpire < Date.now()) return res.status(400).json({ message: 'Invalid or expired OTP' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    res.status(200).json({ message: 'Password reset successful. You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, verifyEmail, forgotPassword, resetPassword, resendOtp };