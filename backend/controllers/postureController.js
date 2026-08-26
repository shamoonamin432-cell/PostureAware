const PostureSession = require('../models/PostureSession');

// @desc    Save a posture session
// @route   POST /api/posture/save
// @access  Protected
const savePostureSession = async (req, res) => {
  try {
    const { postureScore, duration, status, physiotherapistId } = req.body;

    const session = await PostureSession.create({
      userId: req.user._id,
      physiotherapistId, // Optional, can be null
      postureScore,
      duration,
      status,
    });

    // Emit real-time event for new posture session
    try {
      const { emitEvent } = require('../utils/socketService');
      emitEvent(req.user._id.toString(), 'new-posture-session', session);
      console.log('New posture session event emitted for user:', req.user._id);
    } catch (socketError) {
      console.error('Failed to emit socket event:', socketError);
    }

    res.status(201).json({
      success: true,
      message: 'Posture session saved successfully',
      data: session,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Get advanced posture analytics
// @route   GET /api/posture/advanced-analytics
// @access  Protected + Premium
const getAdvancedAnalytics = async (req, res) => {
  try {
    const stats = await PostureSession.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 }, avgScore: { $avg: '$postureScore' } } },
    ]);

    res.json({
      success: true,
      message: 'Advanced analytics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Get user's posture history
// @route   GET /api/posture/history
// @access  Protected
const getPostureHistory = async (req, res) => {
  try {
    const history = await PostureSession.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      success: true,
      message: 'Posture history retrieved successfully',
      data: history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

module.exports = {
  savePostureSession,
  getAdvancedAnalytics,
  getPostureHistory,
};
