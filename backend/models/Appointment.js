const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  physiotherapistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Physiotherapist', // Or User if physio is a role on User
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['booked', 'completed', 'cancelled', 'cancelled_pending', 'missed'],
    default: 'booked',
  },
  missedBy: {
    type: String,
    enum: ['none', 'patient', 'physiotherapist', 'both'],
    default: 'none',
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid', 'refunded'],
    default: 'unpaid',
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
  },
  amount: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  // New fields for Refund Policy
  refundPolicyAccepted: {
    type: Boolean,
    required: true,
  },
  cancelledAt: {
    type: Date,
  },
  cancellationReason: {
    type: String,
  },
  refundPercentage: {
    type: Number, // 0, 80, 100
  },
  refundAmount: {
    type: Number,
  },
  refundStatus: {
    type: String,
    enum: ['refunded', 'not_refunded', 'failed'],
  },
  paymentIntentId: {
    type: String,
  },
  // Completion details
  completedAt: {
    type: Date,
  },
  completedBy: {
    type: String, // 'system' or user ID
  },
  feedbackId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Feedback',
  },
  // Shared Data
  sharedFields: {
    name: { type: Boolean, default: false },
    age: { type: Boolean, default: false },
    height: { type: Boolean, default: false },
    weight: { type: Boolean, default: false },
    medicalHistory: { type: Boolean, default: false },
  },
  sharedAttachments: [{
    name: String,
    url: String,
    fileType: String, // Renamed from 'type' to avoid Mongoose conflict
  }],
  reminderSent: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Appointment', appointmentSchema);
