
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Load environment variables
try {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
} catch (e) {
  console.log('No .env file found');
}

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/postureaware';
const FsrSensorData = require('./models/FsrSensorData');

const LABEL_MAP = {
  0: 'Ideal',
  1: 'Forward',
  2: 'Backward',
  3: 'Left',
  4: 'Right'
};

async function importDataset() {
  try {
    console.log('📥 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI, {
      dbName: 'postureaware'
    });
    console.log('✅ Connected to MongoDB!');

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('\n🗑️ Clearing existing data...');
    await FsrSensorData.deleteMany({});
    console.log('✅ Data cleared!');

    // Read and parse CSV file manually
    console.log('\n📖 Reading CSV dataset...');
    const csvPath = path.join(__dirname, './dataset/posture_dataset_4_refined.csv');
    const content = fs.readFileSync(csvPath, 'utf8');
    
    // Split into lines
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const headers = lines[0].split(',').map(h => h.trim());
    
    const dataToInsert = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row = {};
      headers.forEach((header, idx) => {
        row[header] = values[idx]?.trim();
      });

      // Convert values
      const data = {
        sessionId: parseInt(row.sessionId),
        timestamp: new Date(parseInt(row.timestamp)),
        deviceId: row.deviceId,
        fsr1: parseInt(row.fsr1),
        fsr2: parseInt(row.fsr2),
        fsr3: parseInt(row.fsr3),
        fsr4: parseInt(row.fsr4),
        fsr5: parseInt(row.fsr5),
        fsr6: parseInt(row.fsr6),
        fsr7: parseInt(row.fsr7),
        fsr8: parseInt(row.fsr8),
        fsr9: parseInt(row.fsr9),
        label: parseInt(row.label),
        posture: row.posture || LABEL_MAP[parseInt(row.label)],
        occupied: true
      };
      dataToInsert.push(data);
    }

    // Insert into DB
    console.log('\n💾 Inserting', dataToInsert.length, 'records...');
    await FsrSensorData.insertMany(dataToInsert);

    console.log('\n✅ Done!', dataToInsert.length, 'records imported!');

    // Verify with count
    const count = await FsrSensorData.countDocuments();
    console.log('📊 Total records in DB:', count);

    // Let's test the history endpoint with our new data!
    const idealCount = await FsrSensorData.countDocuments({ posture: 'Ideal' });
    const leftCount = await FsrSensorData.countDocuments({ posture: { $regex: /Left/i } });
    const rightCount = await FsrSensorData.countDocuments({ posture: { $regex: /Right/i } });
    const forwardCount = await FsrSensorData.countDocuments({ posture: { $regex: /Forward/i } });
    const backwardCount = await FsrSensorData.countDocuments({ posture: { $regex: /Backward/i } });
    
    console.log('\n📊 Posture breakdown:');
    console.log('  Ideal:', idealCount);
    console.log('  Left:', leftCount);
    console.log('  Right:', rightCount);
    console.log('  Forward:', forwardCount);
    console.log('  Backward:', backwardCount);

    await mongoose.disconnect();
    console.log('\n👋 Disconnected!');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

importDataset();
