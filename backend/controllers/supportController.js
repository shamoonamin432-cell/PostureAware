const SupportQuery = require('../models/SupportQuery');

exports.createSupportQuery = async (req, res) => {
  try {
    const { subject, message, userName, userEmail } = req.body;

    const query = await SupportQuery.create({
      user: req.user._id,
      userName: userName || req.user.name,
      userEmail: userEmail || req.user.email,
      subject,
      message
    });

    res.status(201).json({
      success: true,
      data: query
    });
  } catch (error) {
    console.error('Error creating support query:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating support query',
      error: error.message
    });
  }
};

exports.getSupportQueries = async (req, res) => {
  try {
    const queries = await SupportQuery.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: queries
    });
  } catch (error) {
    console.error('Error fetching support queries:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching support queries',
      error: error.message
    });
  }
};

exports.resolveQuery = async (req, res) => {
  try {
    const query = await SupportQuery.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    );

    if (!query) {
      return res.status(404).json({
        success: false,
        message: 'Query not found'
      });
    }

    res.status(200).json({
      success: true,
      data: query
    });
  } catch (error) {
    console.error('Error resolving query:', error);
    res.status(500).json({
      success: false,
      message: 'Error resolving query',
      error: error.message
    });
  }
};
