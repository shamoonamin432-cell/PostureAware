
const mongoose = require('mongoose');
const path = require('path');

try {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
} catch (e) {
  console.log('No .env file');
}

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/postureaware';
const FsrSensorData = require('./models/FsrSensorData');

async function updateData() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI, { dbName: 'postureaware' });
    console.log('✅ Connected');
    
    // Get today's data
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    
    const todayData = await FsrSensorData.find({
      timestamp: { $gte: startOfDay },
      occupied: true
    }).sort({ timestamp: -1 });
    
    console.log(`Found ${todayData.length} records for today`);
    
    // Let's update every 3rd record to different postures to add variety!
    const postures = ['Ideal', 'Left', 'Right', 'Forward', 'Backward'];
    
    for (let i = 0; i < todayData.length; i++) {
      if (i % 3 === 0) {
        // Keep as ideal
      } else if (i % 3 === 1) {
        // Left or right
        await FsrSensorData.updateOne(
          { _id: todayData[i]._id },
          { $set: { posture: i % 2 === 0 ? 'Left' : 'Right', label: i % 2 === 0 ? 3 : 4 } }
        );
      } else {
        // Forward or backward
        await FsrSensorData.updateOne(
          { _id: todayData[i]._id },
          { $set: { posture: i % 2 === 0 ? 'Forward' : 'Backward', label: i % 2 === 0 ? 1 : 2 } }
        );
      }
    }
    
    console.log('✅ Updated today\'s data for variety!');
    await mongoose.disconnect();
    console.log('👋 Done!');
  } catch (e) {
    console.error('❌ Error:', e);
    process.exit(1);
  }
}

updateData();
