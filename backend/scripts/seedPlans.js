const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const SubscriptionPlan = require('../models/SubscriptionPlan');

const plans = [
    {
        name: 'gold',
        price: 47600,
        durationInDays: 30,
        isActive: true,
        features: [
            '10% discount on all appointments',
            '2 Recurring monthly appointments',
            'Priority booking',
        ],
    },
    {
        name: 'platinum',
        price: 95200,
        durationInDays: 30,
        isActive: true,
        features: [
            '20% discount on all appointments',
            '4 Recurring monthly appointments',
            'Dedicated physiotherapist',
            'Priority booking & support',
        ],
    },
];

const seed = async () => {
    const MONGODB_URI = process.env.MONGODB_URI;
    if (!MONGODB_URI) {
        console.error('MONGODB_URI is not set in backend/.env');
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGODB_URI, { dbName: 'postureaware' });
        console.log('Connected to MongoDB');

        for (const plan of plans) {
            const existing = await SubscriptionPlan.findOne({ name: plan.name });
            if (existing) {
                console.log(`Plan "${plan.name}" already exists — skipping.`);
            } else {
                await SubscriptionPlan.create(plan);
                console.log(`Plan "${plan.name}" created successfully.`);
            }
        }

        console.log('\nDone! Subscription plans are ready.');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding plans:', error);
        process.exit(1);
    }
};

seed();
