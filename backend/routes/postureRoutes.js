const express = require('express');
const router = express.Router();
const {
  savePostureSession,
  getAdvancedAnalytics,
  getPostureHistory,
} = require('../controllers/postureController');
const { protect } = require('../middleware/authMiddleware');
const premiumMiddleware = require('../middleware/premiumMiddleware');

// Save session (All users)
router.post('/save', protect, savePostureSession);

// Get history (All users)
router.get('/history', protect, getPostureHistory);

// Advanced analytics (Premium only)
router.get('/advanced-analytics', protect, premiumMiddleware, getAdvancedAnalytics);

module.exports = router;
