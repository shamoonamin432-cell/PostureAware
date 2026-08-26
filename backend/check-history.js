
const mongoose = require('mongoose');
const path = require('path');

// Load env variables
try {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
} catch (e) {
  console.log('No .env file found');
}

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/postureaware';
const FsrSensorData = require('./models/FsrSensorData');

async function checkHistory() {
  try {
    console.log('Connecting to MongoDB at:', MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected!');
    
    const totalCount = await FsrSensorData.countDocuments();
    console.log('\nTotal samples in DB:', totalCount);
    
    if (totalCount === 0) {
      console.log('\n❌ No history data found yet! You need to start recording sessions first.');
      await mongoose.disconnect();
      return;
    }
    
    const idealCount = await FsrSensorData.countDocuments({ posture: 'Ideal' });
    const forwardCount = await FsrSensorData.countDocuments({ posture: { $regex: /Forward/i } });
    const backwardCount = await FsrSensorData.countDocuments({ posture: { $regex: /Backward/i } });
    const leftCount = await FsrSensorData.countDocuments({ posture: { $regex: /Left/i } });
    const rightCount = await FsrSensorData.countDocuments({ posture: { $regex: /Right/i } });
    
    console.log('\n📊 Posture breakdown:');
    console.log('  Ideal:', idealCount);
    console.log('  Forward:', forwardCount);
    console.log('  Backward:', backwardCount);
    console.log('  Left:', leftCount);
    console.log('  Right:', rightCount);
    
    // Get a few recent samples
    const recentSamples = await FsrSensorData.find().sort({ timestamp: -1 }).limit(10);
    console.log('\n🗓️ 10 most recent samples:');
    recentSamples.forEach((s, i) => {
      console.log(`  ${i+1}. ${new Date(s.timestamp).toLocaleString()} - ${s.posture} - ${s.deviceId}`);
    });
    
    await mongoose.disconnect();
  } catch (err) {
    console.error('\n❌ Error:', err.message);
  }
}

checkHistory();
