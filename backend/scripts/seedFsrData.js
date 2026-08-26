require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const FsrSensorData = require('../models/FsrSensorData');

async function seedData() {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            console.error('No MONGODB_URI found in ../.env');
            process.exit(1);
        }

        await mongoose.connect(uri, { dbName: 'postureaware' });
        console.log('Connected to DB');

        // Create 20 dummy FSR records spanning last few hours
        const dummyData = [];
        const now = Date.now();
        for (let i = 0; i < 20; i++) {
            // Random values between 40 and 100
            dummyData.push({
                fsr1: Math.floor(Math.random() * 60) + 40,
                fsr2: Math.floor(Math.random() * 60) + 40,
                fsr3: Math.floor(Math.random() * 60) + 40,
                fsr4: Math.floor(Math.random() * 60) + 40,
                fsr5: Math.floor(Math.random() * 60) + 40,
                fsr6: Math.floor(Math.random() * 60) + 40,
                timestamp: new Date(now - i * 30 * 60000) // 30 minutes apart
            });
        }

        await FsrSensorData.insertMany(dummyData);
        console.log('Successfully inserted 20 FSR records');

    } catch (error) {
        console.error('Seeding error:', error);
    } finally {
        mongoose.disconnect();
    }
}

seedData();
