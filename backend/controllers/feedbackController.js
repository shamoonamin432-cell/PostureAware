const Feedback = require('../models/Feedback');
const Appointment = require('../models/Appointment');
const Physiotherapist = require('../models/Physiotherapist');
const { emitEvent } = require('../utils/socketService');

const createFeedback = async (req, res) => {
  try {
    if (req.user.role !== 'patient') {
      return res.status(403).json({ message: 'Only patients can give feedback' });
    }

    const { physiotherapistId, message, rating, appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment ID is required' });
    }

    // Check appointment status
    const appointment = await Appointment.findById(appointmentId).populate('physiotherapistId');
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.status !== 'completed') {
      return res.status(400).json({ message: 'Feedback can only be given for completed appointments' });
    }

    if (appointment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get the Physiotherapist's User ID for socket notification
    const physioUserId = appointment.physiotherapistId.userId;

    // Check if feedback already exists
    const existingFeedback = await Feedback.findOne({ appointmentId });
    if (existingFeedback) {
      return res.status(400).json({ message: 'Feedback already submitted for this appointment' });
    }

    const feedback = await Feedback.create({
      userId: req.user._id,
      physiotherapistId: appointment.physiotherapistId._id, // Save Profile ID for consistency with profile view
      appointmentId,
      message,
      rating,
    });
    
    // Link feedback to appointment
    appointment.feedbackId = feedback._id;
    await appointment.save();

    // Emit real-time feedback event to the physiotherapist's USER room
    if (physioUserId) {
      emitEvent(physioUserId.toString(), 'new_feedback', {
        rating,
        message,
        from: req.user.name
      });
    }

    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Public/Protected: Get feedback for a specific physio (for profile view)
const getFeedbackForPhysio = async (req, res) => {
  try {
    const { physioId } = req.params;
    const feedbacks = await Feedback.find({ physiotherapistId: physioId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPhysioFeedback = async (req, res) => {
  try {
    if (req.user.role !== 'physiotherapist') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Find the physiotherapist profile ID for the current user
    const physio = await Physiotherapist.findOne({ userId: req.user._id });
    
    let query = { physiotherapistId: req.user._id }; // Fallback to User ID
    
    if (physio) {
      // If profile found, look for feedbacks matching either User ID or Profile ID
      query = { 
        $or: [
          { physiotherapistId: req.user._id },
          { physiotherapistId: physio._id }
        ]
      };
    }

    const feedbacks = await Feedback.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createFeedback,
  getPhysioFeedback,
  getFeedbackForPhysio
};
