const mongoose = require('mongoose');
const User = require('../models/User');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const checkUsers = async () => {
  try {
    console.log('URI:', process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'postureaware'
    });
    console.log('Connected to MongoDB');

    const users = await User.find({});
    console.log('Users in MongoDB:', users.length);
    users.forEach(u => console.log(`- ${u.email} (${u.role})`));

  } catch (error) {
    console.log('Error:', error);
  }
  process.exit();
};

checkUsers();