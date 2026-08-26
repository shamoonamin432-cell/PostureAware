const mongoose = require('mongoose');

const physiotherapistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  specialization: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
    default: 'Gujranwala', // Default for now
  },
  latitude: {
    type: Number,
    default: 0,
  },
  longitude: {
    type: Number,
    default: 0,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  googleMeetLink: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Number,
    default: 0,
  },
  schedule: [{
    day: { type: String, required: true },
    start: { type: String, default: '09:00' },
    end: { type: String, default: '17:00' },
    active: { type: Boolean, default: true }
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Physiotherapist', physiotherapistSchema);
