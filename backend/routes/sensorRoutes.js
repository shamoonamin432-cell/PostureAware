const express = require('express');
const router = express.Router();
const { uploadData, linkDevice, getLatestData } = require('../controllers/sensorController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', uploadData);
router.post('/upload', uploadData);
router.post('/link', protect, linkDevice);
router.get('/latest', protect, getLatestData);

module.exports = router;
