const Payment = require('../models/Payment');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const User = require('../models/User');
const Invoice = require('../models/Invoice');
const stripe = require('../config/stripe');
const { sendNotification } = require('../services/notificationService');
const { emitEvent } = require('../utils/socketService');

// Helper to get admin users
const getAdminUsers = async () => {
  return await User.find({ role: 'admin' });
};

// @desc    Create a subscription plan
// @route   POST /api/plans
// @access  Admin
const createPlan = async (req, res) => {
  try {
    const { name, price, durationInDays, features, isActive } = req.body;

    const plan = await SubscriptionPlan.create({
      name,
      price,
      durationInDays,
      features,
      isActive,
    });

    res.status(201).json({
      success: true,
      message: 'Subscription plan created successfully',
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Get all subscription plans
// @route   GET /api/plans
// @access  Protected
const getPlans = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.find({ isActive: true });
    res.json({
      success: true,
      message: 'Plans retrieved successfully',
      data: plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const createStripeSubscription = async (user, plan, paymentMethod) => {
  // If plan has no stripePriceId, create a placeholder payment intent for one-time charge simulation
  if (!plan.stripePriceId) {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: plan.price * 100, // Amount in cents
      currency: 'pkr',
      customer: user.stripeCustomerId,
      metadata: {
        userId: user._id.toString(),
        planId: plan._id.toString(),
        isSimulated: 'true'
      },
      payment_method_types: ['card'],
    });

    const payment = await Payment.create({
      user: user._id,
      subscriptionPlan: plan._id,
      amount: plan.price,
      paymentMethod: paymentMethod || 'card',
      paymentStatus: 'pending',
      transactionId: paymentIntent.id,
      stripePaymentIntentId: paymentIntent.id,
      stripeCustomerId: user.stripeCustomerId,
      currency: 'pkr',
    });

    return { subscription: { id: 'simulated_' + Date.now() }, paymentIntent, payment };
  }

  const subscription = await stripe.subscriptions.create({
    customer: user.stripeCustomerId,
    items: [{ price: plan.stripePriceId }],
    payment_behavior: 'default_incomplete',
    payment_settings: { save_default_payment_method: 'on_subscription' },
    expand: ['latest_invoice.payment_intent'],
    metadata: {
      userId: user._id.toString(),
      planId: plan._id.toString(),
    },
  });

  const paymentIntent = subscription.latest_invoice.payment_intent;

  const payment = await Payment.create({
    user: user._id,
    subscriptionPlan: plan._id,
    amount: plan.price,
    paymentMethod: paymentMethod || 'card',
    paymentStatus: 'pending',
    transactionId: paymentIntent.id,
    stripePaymentIntentId: paymentIntent.id,
    stripeCustomerId: user.stripeCustomerId,
    stripeSubscriptionId: subscription.id,
    currency: 'usd',
  });

  return { subscription, paymentIntent, payment };
};

// @desc    Initiate a payment (Create Stripe Subscription)
// @route   POST /api/payments/initiate
// @access  Protected
const initiatePayment = async (req, res) => {
  try {
    const { planId, paymentMethod } = req.body;
    const userId = req.user._id;

    const plan = await SubscriptionPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Subscription plan not found',
        data: null,
      });
    }

    let user = await User.findById(userId);

    // Check for simulated environment
    const isSimulated = process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.includes('placeholder');

    // 1. Create Stripe Customer if not exists (Skip if simulated)
    if (!user.stripeCustomerId && !isSimulated) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          userId: user._id.toString(),
        },
      });
      user.stripeCustomerId = customer.id;
      await user.save();
    } else if (!user.stripeCustomerId && isSimulated) {
      user.stripeCustomerId = 'cus_simulated_' + Date.now();
      await user.save();
    }

    // Handle Simulated Flow
    if (isSimulated) {
      const payment = await Payment.create({
        user: user._id,
        subscriptionPlan: plan._id,
        amount: plan.price,
        paymentMethod: paymentMethod || 'card',
        paymentStatus: 'pending',
        transactionId: 'tx_simulated_' + Date.now(),
        stripePaymentIntentId: 'pi_simulated_' + Date.now(),
        stripeCustomerId: user.stripeCustomerId,
        stripeSubscriptionId: 'sub_simulated_' + Date.now(),
        currency: 'pkr',
      });

      return res.status(201).json({
        success: true,
        message: 'Payment initiated (Simulated)',
        data: {
          payment,
          clientSecret: null, // No secret means simulation
          subscriptionId: payment.stripeSubscriptionId,
          isSimulated: true
        },
      });
    }

    const { subscription, paymentIntent, payment } = await createStripeSubscription(
      user,
      plan,
      paymentMethod
    );

    res.status(201).json({
      success: true,
      message: 'Payment initiated successfully',
      data: {
        payment,
        clientSecret: paymentIntent.client_secret,
        subscriptionId: subscription.id,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Simulate Payment Success (For Dev/Demo)
// @route   POST /api/payments/simulate-success
// @access  Protected
const simulatePaymentSuccess = async (req, res) => {
  try {
    const { paymentId } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    // Reuse handlePaymentSuccess logic manually
    // Mocking an invoice object since handlePaymentSuccess expects one
    const mockInvoice = {
      subscription: payment.stripeSubscriptionId,
      payment_intent: payment.stripePaymentIntentId,
      number: 'INV-MOCK-' + Date.now(),
      amount_paid: payment.amount * 100,
      currency: payment.currency || 'pkr',
      created: Math.floor(Date.now() / 1000),
      due_date: Math.floor(Date.now() / 1000),
      customer: payment.stripeCustomerId,
      lines: {
        data: [{
          price: { id: 'price_mock' }
        }]
      }
    };

    // We need to manually update payment and user since handlePaymentSuccess
    // relies on finding payment by stripeSubscriptionId which might be simulated

    payment.paymentStatus = 'success';
    await payment.save();

    const plan = await SubscriptionPlan.findById(payment.subscriptionPlan);
    const user = await User.findById(payment.user);

    if (plan && user) {
      user.subscriptionPlan = plan._id;
      user.isSubscribed = true;
      user.subscriptionStartDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + plan.durationInDays);
      user.subscriptionEndDate = endDate;
      user.isPremium = true;
      await user.save();

      // Send notification
      await sendNotification({
        userId: user._id,
        role: 'user',
        title: 'Payment Successful',
        message: `Your upgrade to ${plan.name} was successful.`,
        type: 'membership',
        relatedEntityId: payment._id
      });
    }

    res.json({
      success: true,
      message: 'Payment success simulated',
      data: { user, payment }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Handle Stripe Webhook
// @route   POST /api/webhook
// @access  Public (Stripe)
const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.rawBody || req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'invoice.payment_succeeded':
      const invoice = event.data.object;
      await handlePaymentSuccess(invoice);
      break;
    case 'invoice.payment_failed':
      const invoiceFailed = event.data.object;
      await handlePaymentFailure(invoiceFailed);
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({
    success: true,
    message: 'Webhook received',
    data: null,
  });
};

const handlePaymentSuccess = async (invoice) => {
  try {
    const subscriptionId = invoice.subscription;
    const paymentIntentId = invoice.payment_intent;

    if (paymentIntentId) {
      const existing = await Payment.findOne({ stripePaymentIntentId: paymentIntentId, paymentStatus: 'success' });
      if (existing) {
        console.log(`Stripe payment success already processed for paymentIntent ${paymentIntentId}`);
        return;
      }
    }

    let payment = await Payment.findOne({ stripeSubscriptionId: subscriptionId, paymentStatus: 'pending' });

    if (!payment) {
      // This could be a renewal payment. Create a new payment record.
      const customerId = invoice.customer;
      const user = await User.findOne({ stripeCustomerId: customerId });

      if (user) {
        const priceId = invoice.lines.data[0].price.id;
        const plan = await SubscriptionPlan.findOne({ stripePriceId: priceId });

        if (plan) {
          payment = await Payment.create({
            user: user._id,
            subscriptionPlan: plan._id,
            amount: invoice.amount_paid / 100, // Stripe amount is in cents
            paymentMethod: 'card',
            paymentStatus: 'success',
            transactionId: paymentIntentId || invoice.number,
            stripePaymentIntentId: paymentIntentId,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscriptionId,
            currency: invoice.currency,
          });
        }
      }
    }

    if (payment) {
      payment.paymentStatus = 'success';
      payment.stripePaymentIntentId = paymentIntentId;
      await payment.save();

      const plan = await SubscriptionPlan.findById(payment.subscriptionPlan);
      const user = await User.findById(payment.user);

      user.subscriptionPlan = plan._id;
      user.isSubscribed = true;
      user.subscriptionStartDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + plan.durationInDays);
      user.subscriptionEndDate = endDate;
      user.isPremium = true;
      await user.save();

      await Invoice.create({
        user: user._id,
        payment: payment._id,
        invoiceNumber: invoice.number,
        amount: payment.amount,
        issueDate: new Date(invoice.created * 1000),
        dueDate: new Date(invoice.due_date * 1000 || Date.now()),
        status: 'paid',
      });

      console.log(`Payment success processed for user ${user.email}`);

      // --- NOTIFICATIONS ---
      // 1. Notify User
      await sendNotification({
        userId: user._id,
        role: 'user',
        title: 'Payment Successful',
        message: `Your payment of ${invoice.currency.toUpperCase()} ${(invoice.amount_paid / 100).toFixed(2)} was successful. Membership active until ${endDate.toLocaleDateString()}.`,
        type: 'membership',
        relatedEntityId: payment._id
      });

      // 2. Notify Admin(s)
      const admins = await getAdminUsers();
      for (const admin of admins) {
        await sendNotification({
          userId: admin._id,
          role: 'admin',
          title: 'Payment Received',
          message: `User ${user.name} paid ${invoice.currency.toUpperCase()} ${(invoice.amount_paid / 100).toFixed(2)}.`,
          type: 'membership',
          relatedEntityId: payment._id
        });

        // Emit socket event to admin
        emitEvent(admin._id.toString(), 'payment_received', {
          amount: invoice.amount_paid / 100,
          currency: invoice.currency,
          user: user.name
        });
      }
      // ---------------------
    }
  } catch (error) {
    console.error('Error handling payment success', {
      error: error.message,
      invoiceId: invoice.id,
    });
  }
};

const handlePaymentFailure = async (invoice) => {
  try {
    const subscriptionId = invoice.subscription;
    const payment = await Payment.findOne({ stripeSubscriptionId: subscriptionId });

    if (payment) {
      payment.paymentStatus = 'failed';
      await payment.save();
      console.log(`Payment failed recorded for subscription ${subscriptionId}`);

      // --- NOTIFICATIONS ---
      // 1. Notify User
      await sendNotification({
        userId: payment.user,
        role: 'user',
        title: 'Payment Failed',
        message: `Your subscription payment failed. Please update your payment method.`,
        type: 'membership',
        relatedEntityId: payment._id
      });
    }
  } catch (error) {
    console.error('Error handling payment failure', {
      error: error.message,
      invoiceId: invoice.id,
    });
  }
};

// @desc    Confirm a payment
// @route   POST /api/payments/confirm
// @access  Protected
const confirmPayment = async (req, res) => {
  try {
    const { paymentId } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
        data: null,
      });
    }

    if (payment.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized',
        data: null,
      });
    }

    res.json({
      success: true,
      message: 'Payment status retrieved successfully',
      data: payment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Unsubscribe user (clear subscription from DB immediately)
// @route   POST /api/payments/unsubscribe
// @access  Protected
const unsubscribeUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Clear subscription fields
    user.isSubscribed = false;
    user.subscriptionPlan = null;
    user.subscriptionStartDate = null;
    user.subscriptionEndDate = null;
    user.isPremium = false;
    await user.save();

    // Also mark the latest active payment as cancelled
    await Payment.findOneAndUpdate(
      { user: user._id, paymentStatus: 'success' },
      { paymentStatus: 'cancelled' },
      { sort: { createdAt: -1 } }
    );

    res.json({
      success: true,
      message: 'Unsubscribed successfully',
      data: null,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const { subscriptionId } = req.body;

    if (!subscriptionId) {
      return res.status(400).json({
        success: false,
        message: 'subscriptionId is required',
        data: null,
      });
    }

    const payment = await Payment.findOne({
      stripeSubscriptionId: subscriptionId,
      user: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found for current user',
        data: null,
      });
    }

    const stripeSubscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });

    res.json({
      success: true,
      message: 'Subscription cancellation scheduled',
      data: stripeSubscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// Get My Payments
const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('subscriptionPlan')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Payments retrieved',
      data: payments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get My Invoices
const getMyInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user._id })
      .sort({ issueDate: -1 });
    res.json({
      success: true,
      message: 'Invoices retrieved',
      data: invoices
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Subscription Status
const getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('subscriptionPlan');
    res.json({
      success: true,
      data: {
        isSubscribed: user.isSubscribed,
        plan: user.subscriptionPlan,
        endDate: user.subscriptionEndDate
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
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
};
