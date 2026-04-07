const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User'); // Import the User model

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// --- Auto-Seeder Function ---
const createSuperAdmin = async () => {
  try {
    // Check if an admin already exists
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin@123', salt);

      await User.create({
        name: 'Super Admin',
        email: 'admin@udemyclone.com',
        password: hashedPassword,
        role: 'admin',
        isVerified: true
      });
      console.log('✅ Super Admin automatically created on server startup.');
    } else {
      console.log('👍 Super Admin already exists.');
    }
  } catch (error) {
    console.error('❌ Error creating Super Admin:', error.message);
  }
};

// Call the function so it runs when the server boots
createSuperAdmin();
// ----------------------------

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use("/api/categories", require('./routes/categoryRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/enrollments', require('./routes/enrollmentRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/users', require('./routes/userRoutes'));


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});