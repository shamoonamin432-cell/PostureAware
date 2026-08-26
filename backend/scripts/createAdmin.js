const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const User = require('../models/User');
const admin = require('../config/firebaseAdmin');

const createAdmin = async () => {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set in backend/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      dbName: 'postureaware'
    });
    console.log('Connected to MongoDB');

    const adminEmail = 'posture309@gmail.com';
    const adminPassword = 'Admin@123'; 
    const adminName = 'System Admin';

    // 1. Create/Get Firebase User
    let firebaseUid;
    try {
      const userRecord = await admin.auth().getUserByEmail(adminEmail);
      console.log('Firebase user already exists:', userRecord.uid);
      firebaseUid = userRecord.uid;
      
      // Update password just in case
      await admin.auth().updateUser(firebaseUid, {
        password: adminPassword,
        displayName: adminName,
        emailVerified: true
      });
      console.log('Firebase user password updated.');

    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        console.log('Creating new Firebase user...');
        const userRecord = await admin.auth().createUser({
          email: adminEmail,
          password: adminPassword,
          displayName: adminName,
          emailVerified: true,
        });
        firebaseUid = userRecord.uid;
        console.log('Firebase user created:', firebaseUid);
      } else {
        throw error;
      }
    }

    // 2. Create/Update MongoDB User
    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      console.log('Admin user exists in MongoDB, updating...');
      adminExists.firebaseUid = firebaseUid;
      adminExists.role = 'admin';
      adminExists.status = 'approved';
      adminExists.isActive = true;
      adminExists.password = adminPassword; // Sync password hash if using matchPassword
      await adminExists.save();
      console.log('Admin user updated in MongoDB!');
    } else {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        status: 'approved',
        isActive: true,
        firebaseUid: firebaseUid
      });
      console.log('Admin user created in MongoDB!');
    }

    console.log('-----------------------------------');
    console.log('Admin Login Credentials:');
    console.log('Email:', adminEmail);
    console.log('Password:', adminPassword);
    console.log('-----------------------------------');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
