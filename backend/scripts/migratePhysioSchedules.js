/**
 * Migration: Add default Mon-Fri schedules to all existing Physiotherapists
 * who currently have an empty schedule array.
 *
 * Run once with: node scripts/migratePhysioSchedules.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Physiotherapist = require('../models/Physiotherapist');

const DEFAULT_SCHEDULE = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => ({
    day,
    start: '09:00',
    end: '17:00',
    active: true
}));

async function migrate() {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) throw new Error('MONGODB_URI is not set in .env');
        console.log('Connecting to MongoDB...');
        await mongoose.connect(uri, { dbName: 'postureaware' });
        console.log('Connected.\n');

        // Find all physios with no schedule entries
        const physiosWithoutSchedule = await Physiotherapist.find({
            $or: [
                { schedule: { $exists: false } },
                { schedule: { $size: 0 } }
            ]
        });

        console.log(`Found ${physiosWithoutSchedule.length} physiotherapist(s) with no schedule.`);

        if (physiosWithoutSchedule.length === 0) {
            console.log('Nothing to migrate. All physios already have a schedule.');
            return;
        }

        const ids = physiosWithoutSchedule.map(p => p._id);
        const result = await Physiotherapist.updateMany(
            { _id: { $in: ids } },
            { $set: { schedule: DEFAULT_SCHEDULE } }
        );

        console.log(`Updated ${result.modifiedCount} physiotherapist record(s) with the default schedule.`);
    } catch (err) {
        console.error('Migration failed:', err.message);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected.');
    }
}

migrate();
