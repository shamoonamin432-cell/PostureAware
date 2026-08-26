const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'patient', 'physiotherapist', 'admin'], // 'user' and 'patient' are often used interchangeably, keeping both for safety or standardizing
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['appointment', 'refund', 'membership', 'system', 'posture'],
    required: true,
  },
  relatedEntityId: {
    type: mongoose.Schema.Types.ObjectId,
    // Dynamic ref is harder in Mongoose without 'onModel', so we keep it as ObjectId.
    // The application logic will know what to look up based on 'type'.
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Notification', notificationSchema);
