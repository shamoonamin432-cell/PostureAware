const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin only once
if (!admin.apps.length) {
  try {
    // Try to locate the service account key
    // Priority 1: Environment variable
    // Priority 2: serviceAccountKey.json in the same directory as this file
    const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(__dirname, 'serviceAccountKey.json');

    // Attempt to load the service account file
    let serviceAccount;
    try {
      serviceAccount = require(serviceAccountPath);
    } catch (err) {
      // Critical Error: Cannot start server without Firebase Admin
      console.error("❌ CRITICAL ERROR: 'serviceAccountKey.json' not found in backend/config/");
      console.error("   This file is REQUIRED for Firebase Authentication.");
      console.error("   Please download it from Firebase Console -> Project Settings -> Service Accounts");
      console.error("   and save it as 'serviceAccountKey.json' in 'postureaware/backend/config/'.");
      process.exit(1); // Stop the server
    }

    if (serviceAccount) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
      console.log('✅ Firebase Admin initialized successfully');
    }
  } catch (error) {
    console.error('❌ Firebase Admin initialization failed:', error.message);
    process.exit(1);
  }
}

module.exports = admin;
