const express = require('express');
const bodyParser = require('body-parser');
const { handleStripeWebhook } = require('../controllers/paymentController');

const router = express.Router();

router.post(
  '/webhook',
  bodyParser.raw({ type: 'application/json' }),
  handleStripeWebhook
);

module.exports = router;

