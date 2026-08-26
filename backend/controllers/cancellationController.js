const CancellationRequest = require('../models/CancellationRequest');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const User = require('../models/User');
const stripe = require('../config/stripe');
const { sendNotification } = require('../services/notificationService');

// @desc    Create a cancellation request
// @route   POST /api/cancellations
// @access  Protected (User)
const createCancellationRequest = async (req, res) => {
  try {
    const { appointmentId, reason, paymentTransactionId, physiotherapistId } = req.body;

    // Check if request already exists
    const existingRequest = await CancellationRequest.findOne({ appointmentId });
    if (existingRequest) {
      return res.status(400).json({ message: 'Cancellation request already pending or processed' });
    }

    const request = await CancellationRequest.create({
      appointmentId,
      userId: req.user._id,
      physiotherapistId: physiotherapistId || req.user._id, // Fallback for mock
      paymentTransactionId,
      reason,
      status: 'pending',
    });

    // --- NOTIFICATION: Notify Admin of New Request ---
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await sendNotification({
        userId: admin._id,
        role: 'admin',
        title: 'New Cancellation Request',
        message: `User ${req.user.name} requested cancellation for appointment. Reason: ${reason}`,
        type: 'appointment',
        relatedEntityId: request._id
      });
    }
    // ------------------------------------------------

    res.status(201).json({
      success: true,
      message: 'Cancellation request submitted successfully',
      data: request,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all cancellation requests (admin)
// @route   GET /api/cancellations/admin
// @access  Protected (Admin)
const getAllCancellationRequests = async (req, res) => {
  try {
    const requests = await CancellationRequest.find({})
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get cancellation requests for current user
// @route   GET /api/cancellations/mine
// @access  Protected (User)
const getMyCancellationRequests = async (req, res) => {
  try {
    const requests = await CancellationRequest.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Process cancellation request (Approve/Reject)
// @route   PUT /api/cancellations/:id/process
// @access  Protected (Admin)
const processCancellationRequest = async (req, res) => {
  try {
    const { status, adminResponse } = req.body; // status: 'approved' | 'rejected'
    const requestId = req.params.id;

    const request = await CancellationRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Cancellation request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Request already processed' });
    }

    request.status = status;
    request.adminResponse = adminResponse || status;
    request.updatedAt = Date.now();

    let refundStatus = 'not_refunded';

    if (status === 'approved') {
      // Trigger Refund Logic
      if (request.paymentTransactionId) {
        // Try to find Payment record
        const payment = await Payment.findOne({ transactionId: request.paymentTransactionId });

        if (payment && payment.paymentMethod === 'card' && payment.paymentStatus === 'success') {
          try {
            // Create Refund via Stripe
            const refund = await stripe.refunds.create({
              payment_intent: payment.stripePaymentIntentId,
              // amount: ... // Optional: partial refund. Default is full.
            });

            request.refundDetails = {
              refundId: refund.id,
              originalPaymentReference: request.paymentTransactionId,
              amount: refund.amount / 100, // Stripe uses cents
              status: refund.status === 'succeeded' ? 'success' : 'failed', // Stripe status mapping
              timestamp: new Date(),
            };

            // Update Payment status
            payment.paymentStatus = 'refunded'; // Or 'partially_refunded'
            await payment.save();
            refundStatus = 'refunded';

          } catch (stripeError) {
            console.error('Stripe Refund Error:', stripeError);
            request.refundDetails = {
              status: 'failed',
              timestamp: new Date(),
              originalPaymentReference: request.paymentTransactionId,
              amount: payment.amount,
            };
            refundStatus = 'failed';
          }
        } else {
          // No valid card payment found or mock payment
          console.log('No valid stripe payment found for refund');
          request.refundDetails = {
            status: 'failed', // or 'skipped'
            timestamp: new Date(),
            originalPaymentReference: request.paymentTransactionId,
            amount: 0
          }
        }
      }
    }

    await request.save();

    // --- NOTIFICATION: Notify User of Decision ---
    const userMessage = status === 'approved'
      ? `Your cancellation request has been APPROVED. ${refundStatus === 'refunded' ? 'Refund initiated.' : ''}`
      : `Your cancellation request has been REJECTED. Reason: ${adminResponse}`;

    await sendNotification({
      userId: request.userId,
      role: 'user',
      title: `Cancellation Request ${status.toUpperCase()}`,
      message: userMessage,
      type: 'refund', // or appointment
      relatedEntityId: request._id
    });
    // ---------------------------------------------

    res.json({
      success: true,
      message: `Request ${status} successfully`,
      data: request,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCancellationRequest,
  getAllCancellationRequests,
  getMyCancellationRequests,
  processCancellationRequest,
};
