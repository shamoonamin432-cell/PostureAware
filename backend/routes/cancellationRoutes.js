const express = require('express');
const router = express.Router();
const {
  createCancellationRequest,
  getAllCancellationRequests,
  getMyCancellationRequests,
  processCancellationRequest,
} = require('../controllers/cancellationController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', protect, createCancellationRequest);
router.get('/admin', protect, admin, getAllCancellationRequests);
router.get('/mine', protect, getMyCancellationRequests);
router.put('/:id/process', protect, admin, processCancellationRequest);

module.exports = router;
