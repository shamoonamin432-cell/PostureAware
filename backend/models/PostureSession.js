const mongoose = require('mongoose');

const postureSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  physiotherapistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  postureScore: {
    type: Number,
    required: true,
  },
  duration: {
    type: Number, // in seconds
    required: true,
  },
  status: {
    type: String,
    enum: ['good', 'bad'],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('PostureSession', postureSessionSchema);
