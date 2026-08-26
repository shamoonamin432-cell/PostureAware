const express = require('express');
const router = express.Router();
const {
  createPlan,
  getPlans,
  initiatePayment,
  confirmPayment,
  getMyPayments,
  getSubscriptionStatus,
  cancelSubscription,
  handleStripeWebhook,
  getMyInvoices,
  simulatePaymentSuccess,
  unsubscribeUser, // New: clears subscription from DB
} = require('../controllers/paymentController');
const { protect, admin } = require('../middleware/authMiddleware');

// Plan routes
router.post('/plans', protect, admin, createPlan);
router.get('/plans', protect, getPlans);

// Payment routes
router.post('/payments/initiate', protect, initiatePayment);
router.post('/payments/stripe/subscribe', protect, initiatePayment);
router.post('/payments/confirm', protect, confirmPayment);
router.post('/payments/simulate-success', protect, simulatePaymentSuccess);
router.post('/payments/unsubscribe', protect, unsubscribeUser); // New: clears DB subscription
router.get('/payments/my', protect, getMyPayments);
router.get('/payments/invoices', protect, getMyInvoices);

// Stripe + subscription management
router.post('/payments/stripe/webhook', handleStripeWebhook);
router.post('/payments/stripe/cancel', protect, cancelSubscription);

// Subscription routes
router.get('/subscription/status', protect, getSubscriptionStatus);

module.exports = router;
