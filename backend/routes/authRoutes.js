const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  verifyUser,
  verifyOTP,
  forgotPassword,
  validateResetOTP,
  resetPassword,
  uploadDocuments,
  updateUserProfile,
  getUserProfile,
  uploadFile
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { protectFirebase } = require('../middleware/firebaseAuthMiddleware');
const upload = require('../config/upload');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/upload', protect, upload.single('file'), uploadFile);
router.post('/upload-docs', upload.fields([
  { name: 'degreeCertificate', maxCount: 1 },
  { name: 'licenseCertificate', maxCount: 1 }
]), uploadDocuments);
router.post('/verify-otp', verifyOTP);
router.post('/forgot-password', forgotPassword);
router.post('/validate-reset-otp', validateResetOTP);
router.post('/reset-password', resetPassword);
router.post('/verify', protectFirebase, verifyUser);

// Profile Routes
router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

module.exports = router;
