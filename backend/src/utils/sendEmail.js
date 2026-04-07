// src/utils/sendEmail.js
const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // 1. Create a transporter
  const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // 2. Define the email options
  const mailOptions = {
    from: 'Coursely <noreply@coursely.com>', // Cleaned up the sender name!
    to: options.email,
    subject: options.subject,
    text: options.message,     // Fallback for old email clients
    html: options.html,        // <--- THIS IS THE MAGIC LINE
  };

  // 3. Send the email
  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;