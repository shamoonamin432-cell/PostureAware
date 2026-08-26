const express = require('express');
const router = express.Router();
const { createSupportQuery, getSupportQueries, resolveQuery } = require('../controllers/supportController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createSupportQuery);
router.get('/', protect, getSupportQueries); // Admin only in future?
router.patch('/:id/resolve', protect, resolveQuery);

module.exports = router;
