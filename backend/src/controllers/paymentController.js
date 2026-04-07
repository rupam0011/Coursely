const Razorpay = require('razorpay');
const crypto = require('crypto'); // Built into Node.js, no need to install
const Course = require('../models/Course');
const User = require('../models/User');

// Initialize Razorpay with your Test Keys
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Create Razorpay Order
// @route   POST /api/payments/create-order
// @access  Private (Student)
const createOrder = async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Razorpay expects the amount in the smallest currency unit (paise for INR)
    // Example: ₹499 becomes 49900 paise
    const amount = course.price * 100;

    const options = {
      amount: amount,
      currency: 'INR',
      receipt: `receipt_course_${course._id}`, // Just a tracking string
      // --- ADDED NOTES FOR WEBHOOK ---
      notes: {
        courseId: course._id.toString(),
        userId: req.user.id.toString()
      }
    };

    const order = await razorpay.orders.create(options);

    if (!order) {
      return res.status(500).json({ message: 'Error creating Razorpay order' });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Payment & Enroll Student
// @route   POST /api/payments/verify
// @access  Private (Student)
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId } = req.body;

    // 1. Create the expected signature using your secret key
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    // 2. Compare the signatures
    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // 3. Payment is 100% legit! Enroll the student.
      const user = await User.findById(req.user.id);
      
      if (!user.coursesEnrolled.includes(courseId)) {
        user.coursesEnrolled.push(courseId);
        await user.save();
      }

      res.status(200).json({
        success: true,
        message: 'Payment verified successfully. You are now enrolled!',
      });
    } else {
      res.status(400).json({ message: 'Invalid payment signature!' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Razorpay Webhook for successful payments (Background Fallback)
// @route   POST /api/payments/webhook
// @access  Public (Called by Razorpay Servers)
const razorpayWebhook = async (req, res) => {
  try {
    // 1. Get the signature from the headers
    const signature = req.headers['x-razorpay-signature'];
    
    // 2. Get your Webhook Secret from your .env file
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // 3. Verify the signature securely
    const shasum = crypto.createHmac('sha256', webhookSecret);
    shasum.update(JSON.stringify(req.body));
    const digest = shasum.digest('hex');

    if (digest === signature) {
      // 4. Check if the event is a successful payment
      if (req.body.event === 'payment.captured') {
        const paymentEntity = req.body.payload.payment.entity;
        
        // 5. Extract the notes we attached during createOrder
        const courseId = paymentEntity.notes.courseId;
        const userId = paymentEntity.notes.userId;

        // 6. Enroll the user! (Just in case the frontend failed to do so)
        const user = await User.findById(userId);
        if (user && !user.coursesEnrolled.includes(courseId)) {
          user.coursesEnrolled.push(courseId);
          await user.save();
          console.log(`[Webhook] Successfully enrolled User ${userId} into Course ${courseId}`);
        }
      }
      res.status(200).json({ status: 'ok' });
    } else {
      res.status(400).json({ status: 'Invalid signature' });
    }
  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(500).json({ status: 'Error processing webhook' });
  }
};

module.exports = { createOrder, verifyPayment, razorpayWebhook };