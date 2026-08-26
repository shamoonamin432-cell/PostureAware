const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const migrateUsers = async () => {
  try {
    console.log('Connecting to MongoDB Atlas...');
    const conn = await mongoose.createConnection(process.env.MONGODB_URI).asPromise();
    console.log('Connected.');

    const testDB = conn.useDb('test');
    const postureDB = conn.useDb('postureaware');

    const testUsers = await testDB.collection('users').find({}).toArray();
    console.log(`Found ${testUsers.length} users in 'test' database.`);

    if (testUsers.length === 0) {
      console.log('No users to migrate.');
      process.exit();
    }

    let migratedCount = 0;
    for (const user of testUsers) {
      const exists = await postureDB.collection('users').findOne({ email: user.email });
      if (!exists) {
        console.log(`Migrating ${user.email}...`);
        await postureDB.collection('users').insertOne(user);
        migratedCount++;
      } else {
        console.log(`Skipping ${user.email} (already exists)`);
      }
    }

    console.log(`\nMigration complete. Moved ${migratedCount} users.`);

  } catch (error) {
    console.error('Error:', error);
  }
  process.exit();
};

migrateUsers();