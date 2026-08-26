const admin = require('../config/firebaseAdmin');
const mongoose = require('mongoose');
const User = require('../models/User');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const cleanup = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'postureaware'
    });
    console.log('Connected.');

    console.log('Fetching Firebase users...');
    const listUsersResult = await admin.auth().listUsers(100);
    const firebaseUsers = listUsersResult.users;

    for (const fbUser of firebaseUsers) {
      const email = fbUser.email;
      console.log(`Checking ${email}...`);

      const mongoUser = await User.findOne({ email });

      if (!mongoUser) {
        console.log(`❌ User ${email} exists in Firebase but NOT in MongoDB. Deleting from Firebase...`);
        await admin.auth().deleteUser(fbUser.uid);
        console.log(`✅ Deleted ${email} from Firebase.`);
      } else {
        console.log(`✅ User ${email} is valid (exists in both).`);
        // Optional: Link UID if missing
        if (!mongoUser.firebaseUid) {
            mongoUser.firebaseUid = fbUser.uid;
            await mongoUser.save();
            console.log(`   Linked firebaseUid for ${email}`);
        }
      }
    }

  } catch (error) {
    console.log('Error:', error);
  }
  process.exit();
};

cleanup();