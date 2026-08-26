const mongoose = require('mongoose');

const cancellationRequestSchema = new mongoose.Schema({
  appointmentId: {
    type: String, // Changed from ObjectId to String to support mock IDs during transition
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  physiotherapistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Linking to User model for physio details (assuming Physio has a User)
    required: true,
  },
  paymentTransactionId: {
    type: String,
    // Required if appointment was paid, but might be null if unpaid/free
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  reason: {
    type: String,
    required: true,
  },
  adminResponse: {
    type: String, // 'approved' or 'rejected' or custom message
  },
  refundDetails: {
    refundId: String,
    originalPaymentReference: String,
    amount: Number,
    status: {
      type: String,
      enum: ['initiated', 'success', 'failed'],
    },
    timestamp: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('CancellationRequest', cancellationRequestSchema);
