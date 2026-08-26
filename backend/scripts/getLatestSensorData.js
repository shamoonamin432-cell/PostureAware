
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const FsrSensorData = require('../models/FsrSensorData');
const SensorData = require('../models/SensorData');

async function getLatestData() {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            console.error('No MONGODB_URI found');
            process.exit(1);
        }

        console.log('Connecting to MongoDB...');
        await mongoose.connect(uri, { dbName: 'postureaware' });
        console.log('Connected to DB\n');

        // Get latest 20 records from fsr_sensor_data
        console.log('=== LATEST FSR SENSOR DATA (fsr_sensor_data) ===\n');
        const latestFsrData = await FsrSensorData.find({}).sort({ timestamp: -1 }).limit(20).lean();

        latestFsrData.forEach((doc, index) => {
            console.log(`--- FSR Record ${index + 1} ---`);
            console.log(JSON.stringify(doc, null, 2));
            console.log();
        });

        console.log('\n=== LATEST OLD SENSOR DATA (sensordatas) ===\n');
        const latestSensorData = await SensorData.find({}).sort({ createdAt: -1 }).limit(10).lean();
        latestSensorData.forEach((doc, index) => {
            console.log(`--- Sensor Record ${index + 1} ---`);
            console.log(JSON.stringify(doc, null, 2));
            console.log();
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

getLatestData();
