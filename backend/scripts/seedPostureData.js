
require('dotenv').config();
const mongoose = require('mongoose');
const PostureSession = require('../models/PostureSession');
const User = require('../models/User');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: 'postureaware' });
    console.log('Connected to MongoDB');

    // Get a test user (first user in DB)
    const testUser = await User.findOne();
    if (!testUser) {
      console.error('No users found in DB, please create a user first');
      process.exit(1);
    }
    console.log('Using test user:', testUser._id);

    // Delete existing sessions for this user to avoid duplicates
    await PostureSession.deleteMany({ userId: testUser._id });
    console.log('Deleted existing sessions');

    // Create sample sessions
    const sessions = [];
    const now = new Date();
    for (let i = 0; i < 15; i++) {
      const date = new Date(now.getTime() - i * 3600000); // 1 hour increments
      const score = Math.floor(Math.random() * 40) + 60; // 60-100
      const status = score > 80 ? 'good' : 'bad';
      const duration = Math.floor(Math.random() * 3000) + 600; // 10-60 mins in seconds
      
      sessions.push({
        userId: testUser._id,
        postureScore: score,
        duration,
        status,
        createdAt: date
      });
    }

    // Insert sample data
    await PostureSession.insertMany(sessions);
    console.log('Successfully seeded', sessions.length, 'posture sessions');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
