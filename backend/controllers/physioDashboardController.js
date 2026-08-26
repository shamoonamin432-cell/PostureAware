const Feedback = require('../models/Feedback');
const PostureSession = require('../models/PostureSession');

const getDashboardStats = async (req, res) => {
  if (req.user.role !== 'physiotherapist') {
    return res.status(403).json({ message: 'Access denied' });
  }

  try {
    const feedbackCount = await Feedback.countDocuments({
      physiotherapistId: req.user._id,
    });

    const avgRating = await Feedback.aggregate([
      { $match: { physiotherapistId: req.user._id } },
      { $group: { _id: null, avg: { $avg: '$rating' } } },
    ]);

    const postureStats = await PostureSession.find({
      physiotherapistId: req.user._id,
    })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      feedbackCount,
      averageRating: avgRating[0]?.avg || 0,
      recentPostureSessions: postureStats,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
};

