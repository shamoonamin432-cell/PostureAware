const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const checkDatabases = async () => {
  try {
    console.log('Connecting to MongoDB Atlas...');
    // Connect without specifying a DB to list all databases
    const conn = await mongoose.createConnection(process.env.MONGODB_URI).asPromise();
    console.log('Connected.');

    const admin = conn.db.admin();
    const result = await admin.listDatabases();
    
    console.log('\n--- Available Databases ---');
    result.databases.forEach(db => {
        console.log(`- ${db.name} (Size: ${db.sizeOnDisk})`);
    });
    console.log('---------------------------\n');
    
    // Now check 'postureaware' specifically
    const postureDB = conn.useDb('postureaware');
    const usersCount = await postureDB.collection('users').countDocuments();
    console.log(`Documents in 'postureaware.users': ${usersCount}`);

    // Check 'test' specifically (default if no DB specified)
    const testDB = conn.useDb('test');
    const testUsersCount = await testDB.collection('users').countDocuments();
    console.log(`Documents in 'test.users': ${testUsersCount}`);

    await conn.close();

  } catch (error) {
    console.error('Error:', error);
  }
  process.exit();
};

checkDatabases();