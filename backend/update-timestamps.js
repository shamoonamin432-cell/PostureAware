
const mongoose = require('mongoose');
const path = require('path');

try {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
} catch (e) {}

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/postureaware';
const FsrSensorData = require('./models/FsrSensorData');

async function updateTimestamps() {
  try {
    console.log('📥 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI, { dbName: 'postureaware' });
    console.log('✅ Connected!');

    console.log('\n📊 Fetching all records...');
    const records = await FsrSensorData.find({}).sort({ timestamp: 1 });

    if (records.length === 0) {
      console.log('❌ No records to update!');
      await mongoose.disconnect();
      return;
    }

    console.log('\n📅 Updating timestamps to be recent...');
    const now = Date.now();
    const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);

    const minTimestamp = records[0].timestamp.getTime();
    const maxTimestamp = records[records.length - 1].timestamp.getTime();
    const range = maxTimestamp - minTimestamp;

    // Bulk write operations
    const bulkOps = [];

    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const originalTs = record.timestamp.getTime();

      // Normalize to 0-1 range
      const normalized = range > 0 ? (originalTs - minTimestamp) / range : 0.5;

      // Map to last 7 days
      const newTs = new Date(sevenDaysAgo + (normalized * (now - sevenDaysAgo)));

      bulkOps.push({
        updateOne: {
          filter: { _id: record._id },
          update: { $set: { timestamp: newTs } }
        }
      });
    }

    // Execute bulk write
    console.log('\n💾 Executing bulk update...');
    await FsrSensorData.bulkWrite(bulkOps);

    console.log('\n✅ Timestamps updated!');
    
    // Verify
    const first = await FsrSensorData.findOne({}).sort({ timestamp: 1 });
    const last = await FsrSensorData.findOne({}).sort({ timestamp: -1 });
    console.log('\n📅 Time range now:');
    console.log('  From:', first.timestamp.toLocaleString());
    console.log('  To:', last.timestamp.toLocaleString());

    await mongoose.disconnect();
    console.log('\n👋 Done!');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

updateTimestamps();
