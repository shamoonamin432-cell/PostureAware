const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const checkCollections = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'postureaware'
    });
    console.log('Connected.');

    const collections = await mongoose.connection.db.listCollections().toArray();
    
    console.log('\n--- MongoDB Collections ---');
    if (collections.length === 0) {
      console.log('No collections found in database "postureaware".');
    } else {
      for (const col of collections) {
        const count = await mongoose.connection.db.collection(col.name).countDocuments();
        console.log(`- ${col.name}: ${count} documents`);
      }
    }
    console.log('---------------------------\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

checkCollections();