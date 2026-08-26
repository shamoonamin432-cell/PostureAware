const admin = require('../config/firebaseAdmin');

const listUsers = async () => {
  try {
    const listUsersResult = await admin.auth().listUsers(10);
    listUsersResult.users.forEach((userRecord) => {
      console.log('user', userRecord.toJSON());
    });
  } catch (error) {
    console.log('Error listing users:', error);
  }
  process.exit();
};

listUsers();