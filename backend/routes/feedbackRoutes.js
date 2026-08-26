const express = require('express');
const router = express.Router();
const {
  createFeedback,
  getPhysioFeedback,
  getFeedbackForPhysio,
} = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createFeedback);
router.get('/physio', protect, getPhysioFeedback);
router.get('/physio/:physioId', protect, getFeedbackForPhysio);

module.exports = router;

