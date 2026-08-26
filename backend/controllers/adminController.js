const User = require('../models/User');
const Physiotherapist = require('../models/Physiotherapist');
const SensorData = require('../models/SensorData');
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const { sendNotification } = require('../services/notificationService');
const { sendEmail } = require('../utils/emailService');

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    // 1. Total Users (Patients)
    const usersCount = await User.countDocuments({ role: 'patient' });

    // 2. Total Physiotherapists
    const physiosCount = await User.countDocuments({ role: { $in: ['physiotherapist', 'physio'] } });

    // 3. Active Sessions (Map to Booked Appointments for now)
    const activeSessions = await Appointment.countDocuments({ status: 'booked' });

    // 4. Total Revenue
    const revenueResult = await Payment.aggregate([
      { $match: { paymentStatus: 'success' } },
      { $group: { _id: null, sum: { $sum: '$amount' } } },
    ]);
    const totalRevenue = revenueResult[0]?.sum || 0;

    res.json({
      usersCount,
      physiosCount,
      activeSessions,
      totalRevenue,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('name email role isActive createdAt phone');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = Boolean(isActive);
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!['patient', 'physio', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all sensor data
// @route   GET /api/admin/sensors
// @access  Private/Admin
const getSensors = async (req, res) => {
  try {
    const sensors = await SensorData.find({}).populate('userId', 'name email');
    res.json(sensors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all payments
// @route   GET /api/admin/payments
// @access  Private/Admin
const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({}).populate('user', 'name email');
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get revenue statistics
// @route   GET /api/admin/revenue
// @access  Private/Admin
const getRevenueStats = async (req, res) => {
  try {
    const totalRevenue = await Payment.aggregate([
      { $match: { paymentStatus: 'success' } },
      { $group: { _id: null, sum: { $sum: '$amount' } } },
    ]);

    const monthlyRevenue = await Payment.aggregate([
      { $match: { paymentStatus: 'success' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      totalRevenue: totalRevenue[0]?.sum || 0,
      monthlyRevenue,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all physiotherapists
// @route   GET /api/admin/physios
// @access  Private/Admin
const getPhysiotherapists = async (req, res) => {
  try {
    const physios = await User.find({ role: { $in: ['physiotherapist', 'physio'] } });
    res.json(physios);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const approvePhysio = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'physiotherapist' && user.role !== 'physio') { // Handle both just in case
      return res.status(400).json({ message: 'User is not a physiotherapist' });
    }

    user.status = 'approved';
    user.isActive = true; // Ensure they are active
    await user.save();

    // Ensure Physiotherapist profile exists (Self-healing for legacy data)
    const existingProfile = await Physiotherapist.findOne({ userId: user._id });
    if (!existingProfile) {
      await Physiotherapist.create({
        userId: user._id,
        specialization: user.specialization || 'General',
        // defaults: lat=0, lon=0, isAvailable=true
      });
    }

    // Send Email
    await sendEmail({
      to: user.email,
      subject: 'Posture Aware Chair - Account Approved',
      text: 'Your account has been approved. You can now log in.'
    });

    // Send Notification
    await sendNotification({
      userId: user._id,
      role: 'physiotherapist',
      title: 'Account Approved',
      message: 'Your account has been approved. You can now log in.',
      type: 'system',
      relatedEntityId: user._id
    });

    res.json({ message: 'Physiotherapist approved successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reject physiotherapist
// @route   PATCH /api/admin/physio/:id/reject
// @access  Private/Admin
const rejectPhysio = async (req, res) => {
  try {
    const { reason } = req.body; // Get rejection reason
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'physiotherapist' && user.role !== 'physio') {
      return res.status(400).json({ message: 'User is not a physiotherapist' });
    }

    user.status = 'rejected';
    user.isActive = false; // Block login permanently
    user.rejectionReason = reason;
    await user.save();

    // Send Email
    await sendEmail({
      to: user.email,
      subject: 'Posture Aware Chair - Account Rejected',
      text: `Your account application has been rejected by the admin.\n\nReason: ${reason || 'Not specified'}\n\nPlease contact support for more information.`
    });

    res.json({ message: 'Physiotherapist rejected successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user (Patient or Physio)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting other admins (optional safeguard)
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin accounts' });
    }

    await User.findByIdAndDelete(req.params.id);
    
    // Cleanup related data
    if (user.role === 'physiotherapist' || user.role === 'physio') {
      await Physiotherapist.findOneAndDelete({ userId: req.params.id });
    }
    
    // Also remove appointments, sensor data etc if strict cleanup is needed
    // For now, we keep historical data (appointments/payments) for audit, 
    // or we could delete them. "Data retention policies" usually implies keeping records.
    // So we just delete the profile and auth access.

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  getDashboardStats,
  getSensors,
  getPayments,
  getRevenueStats,
  getPhysiotherapists,
  updateUserStatus,
  updateUserRole,
  approvePhysio,
  rejectPhysio,
  deleteUser,
};
