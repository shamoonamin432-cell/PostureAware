const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const stripe = require('../config/stripe');
const { sendNotification } = require('../services/notificationService');
const { 
  sendAppointmentConfirmationEmail, 
  sendAppointmentReminderEmail,
  sendNoShowAlertToAdmin,
  sendPhysioNoShowRefundEmail,
  sendPhysioMissedAlertEmail,
  sendPatientMissedNoRefundEmail 
} = require('../utils/emailService');

const Physiotherapist = require('../models/Physiotherapist');
const Payment = require('../models/Payment');
const { emitEvent } = require('../utils/socketService');

// Helper to get admin users
const getAdminUsers = async () => {
  return await User.find({ role: 'admin' });
};

// @desc    Create new appointment
// @route   POST /api/appointments/create
// @access  Protected
const createAppointment = async (req, res) => {
  try {
    console.log('[Appointment Create] Request Body:', JSON.stringify(req.body, null, 2)); // DEBUG LOG

    const {
      physiotherapistId,
      date,
      type,
      amount,
      paymentIntentId,
      refundPolicyAccepted,
      sharedFields,
      sharedAttachments
    } = req.body;

    if (!refundPolicyAccepted) {
      return res.status(400).json({
        success: false,
        message: 'You must accept the refund and cancellation policy to book an appointment.'
      });
    }

    const appointment = await Appointment.create({
      userId: req.user._id,
      physiotherapistId,
      date,
      type,
      amount,
      paymentIntentId,
      refundPolicyAccepted,
      sharedFields: sharedFields || {},
      sharedAttachments: sharedAttachments || [],
      status: 'booked',
      paymentStatus: 'paid' // Assuming payment is done before calling this or immediately
    });

    // Create Payment Record for Admin Dashboard
    await Payment.create({
      user: req.user._id,
      appointment: appointment._id,
      amount: amount,
      paymentMethod: 'card',
      paymentStatus: 'success',
      transactionId: paymentIntentId || `APT-${Date.now()}`,
      stripePaymentIntentId: paymentIntentId,
      description: `Appointment with Physio: ${physiotherapistId}`,
      currency: 'pkr'
    });

    // --- NOTIFICATIONS ---
    // 1. Notify User
    await sendNotification({
      userId: req.user._id,
      role: 'user',
      title: 'Appointment Booked',
      message: `Your appointment for ${new Date(date).toLocaleString()} has been successfully booked.`,
      type: 'appointment',
      relatedEntityId: appointment._id
    });

    // 2. Notify Physio
    // Resolve real User ID from Physiotherapist ID
    const physioDoc = await Physiotherapist.findById(physiotherapistId).populate('userId', 'name email');
    if (physioDoc) {
      await sendNotification({
        userId: physioDoc.userId._id,
        role: 'physiotherapist',
        title: 'New Appointment Assigned',
        message: `You have a new appointment with ${req.user.name} on ${new Date(date).toLocaleString()}.`,
        type: 'appointment',
        relatedEntityId: appointment._id
      });

      // Emit socket event for real-time dashboard update
      emitEvent(physioDoc.userId._id.toString(), 'appointment_booked', {
        date,
        patientName: req.user.name
      });

      // 4. Send Google Meet Confirmation Email (to User and Physio)
      const appointmentDate = new Date(date).toLocaleDateString();
      const appointmentTime = new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      await sendAppointmentConfirmationEmail(
        req.user.email,
        req.user.name,
        physioDoc.userId.email,
        physioDoc.userId.name,
        appointmentDate,
        appointmentTime,
        appointment._id
      );
    }

    // 3. Notify Admin(s)
    const admins = await getAdminUsers();
    for (const admin of admins) {
      await sendNotification({
        userId: admin._id,
        role: 'admin',
        title: 'New Appointment Created',
        message: `User ${req.user.name} booked an appointment with Physio ID ${physiotherapistId}.`,
        type: 'appointment',
        relatedEntityId: appointment._id
      });
    }
    // ---------------------

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel appointment and process refund
// @route   POST /api/appointments/:id/cancel
// @access  Protected
const cancelAppointment = async (req, res) => {
  try {
    const { reason, confirmNoRefund } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({ message: 'Appointment already cancelled' });
    }

    // REFUND POLICY LOGIC
    const appointmentStartTime = new Date(appointment.date).getTime();
    const bookingTime = new Date(appointment.createdAt).getTime();
    const currentTime = Date.now();

    if (currentTime > appointmentStartTime) {
      return res.status(400).json({ message: 'Cannot cancel past appointments' });
    }

    const totalDuration = appointmentStartTime - bookingTime;
    const timeRemaining = appointmentStartTime - currentTime;

    // Calculate percentage of time remaining relative to when it was booked
    // Formula: (appointmentStartTime - currentTime) / (appointmentStartTime - bookingTime) * 100
    // If booking was just made, timeRemaining ~= totalDuration -> 100%
    // If appointment is now, timeRemaining = 0 -> 0%

    let remainingPercentage = (timeRemaining / totalDuration) * 100;

    // Safety check for weird dates
    if (totalDuration <= 0) remainingPercentage = 0;
    if (remainingPercentage > 100) remainingPercentage = 100;
    if (remainingPercentage < 0) remainingPercentage = 0;

    let refundPercentage = 0;

    if (remainingPercentage >= 80) {
      refundPercentage = 100;
    } else if (remainingPercentage >= 50) {
      refundPercentage = 80; // 20% deduction
    } else {
      refundPercentage = 0;
    }

    // Require confirmation for no refund
    if (refundPercentage === 0 && !confirmNoRefund) {
      return res.status(200).json({
        requiresConfirmation: true,
        message: 'No refund applicable. Do you still want to cancel?',
        refundPercentage: 0
      });
    }

    // Process Refund
    let refundAmount = 0;
    let refundStatus = 'not_refunded';

    if (refundPercentage > 0 && appointment.paymentIntentId) {
      try {
        refundAmount = Math.round(appointment.amount * (refundPercentage / 100));

        // Stripe Refund
        await stripe.refunds.create({
          payment_intent: appointment.paymentIntentId,
          amount: refundAmount, // Stripe expects amount in cents if currency is usd? Assuming amount is stored correctly.
          // Note: If amount in DB is in cents, this is correct. If dollars, need * 100.
          // Assuming amount in DB is in smallest currency unit (e.g. cents/kobo) as per Stripe standard.
        });

        refundStatus = 'refunded';
      } catch (stripeError) {
        console.error('Stripe refund failed:', stripeError);
        refundStatus = 'failed';
        // We still cancel the appointment but log the error? 
        // Or should we fail the cancellation? 
        // User requirements say "Refunds must be processed automatically". 
        // If it fails, maybe we should alert admin? 
        // For now, we'll mark as failed in DB.
      }
    }

    // Update Appointment
    appointment.status = 'cancelled';
    appointment.cancelledAt = Date.now();
    appointment.cancellationReason = reason;
    appointment.refundPercentage = refundPercentage;
    appointment.refundAmount = refundAmount;
    appointment.refundStatus = refundStatus;

    await appointment.save();

    // --- NOTIFICATIONS ---
    // 1. Notify User
    let userMessage = `Your appointment has been cancelled.`;
    if (refundStatus === 'refunded') {
      userMessage += ` A refund of ${(refundAmount / 100).toFixed(2)} has been processed.`;
    } else if (refundPercentage === 0) {
      userMessage += ` No refund was applicable based on the cancellation policy.`;
    }

    await sendNotification({
      userId: req.user._id,
      role: 'user',
      title: 'Appointment Cancelled',
      message: userMessage,
      type: refundPercentage > 0 ? 'refund' : 'appointment',
      relatedEntityId: appointment._id
    });

    // 2. Notify Physio
    const physioDoc = await Physiotherapist.findById(appointment.physiotherapistId);
    if (physioDoc) {
      await sendNotification({
        userId: physioDoc.userId,
        role: 'physiotherapist',
        title: 'Appointment Cancelled',
        message: `Appointment with ${req.user.name} on ${new Date(appointment.date).toLocaleString()} has been cancelled.`,
        type: 'appointment',
        relatedEntityId: appointment._id
      });
    }

    // 3. Notify Admin(s)
    const admins = await getAdminUsers();
    for (const admin of admins) {
      await sendNotification({
        userId: admin._id,
        role: 'admin',
        title: 'Cancellation Logged',
        message: `User ${req.user.name} cancelled appointment. Refund: ${refundPercentage}%.`,
        type: 'appointment',
        relatedEntityId: appointment._id
      });
    }
    // ---------------------

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: {
        refundPercentage,
        refundAmount,
        refundStatus
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get cancellations (Admin View Only)
// @route   GET /api/appointments/admin/cancellations
// @access  Protected (Admin)
const getAdminCancellations = async (req, res) => {
  try {
    const cancellations = await Appointment.find({ status: 'cancelled' })
      .populate('userId', 'name email')
      .select('userId date cancellationReason refundPercentage refundAmount refundStatus cancelledAt')
      .sort({ cancelledAt: -1 });

    res.json({
      success: true,
      data: cancellations
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get check refund eligibility (Pre-check)
// @route   POST /api/appointments/:id/check-refund
// @access  Protected
const checkRefundEligibility = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    if (appointment.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const appointmentStartTime = new Date(appointment.date).getTime();
    const bookingTime = new Date(appointment.createdAt).getTime();
    const currentTime = Date.now();

    if (currentTime > appointmentStartTime) {
      return res.json({ refundPercentage: 0, message: 'Appointment already passed' });
    }

    const totalDuration = appointmentStartTime - bookingTime;
    const timeRemaining = appointmentStartTime - currentTime;

    let remainingPercentage = (timeRemaining / totalDuration) * 100;

    if (totalDuration <= 0) remainingPercentage = 0;
    if (remainingPercentage > 100) remainingPercentage = 100;
    if (remainingPercentage < 0) remainingPercentage = 0;

    let refundPercentage = 0;
    if (remainingPercentage >= 80) refundPercentage = 100;
    else if (remainingPercentage >= 50) refundPercentage = 80;
    else refundPercentage = 0;

    res.json({
      success: true,
      refundPercentage,
      remainingPercentage
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

// Helper to check and handle past appointments (Auto-mark as missed)
const checkAndCompleteAppointments = async () => {
  try {
    const now = new Date();
    // If appointment is older than 2 hours and still 'booked', mark as 'missed'
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const result = await Appointment.updateMany(
      { 
        status: 'booked',
        date: { $lt: twoHoursAgo } 
      },
      { 
        $set: { 
          status: 'missed',
          missedBy: 'both', // Default if no one reported
          completedAt: now,
          completedBy: 'system'
        } 
      }
    );

    if (result.modifiedCount > 0) {
      console.log(`Auto-marked ${result.modifiedCount} appointments as missed.`);
    }
  } catch (error) {
    console.error('Error auto-handling past appointments:', error);
  }
};

// @desc    Get my appointments
// @route   GET /api/appointments/my-appointments
// @access  Protected
const getMyAppointments = async (req, res) => {
  console.log('getMyAppointments called for user:', req.user._id);
  try {
    await checkAndCompleteAppointments(); // Auto-check on fetch

    const appointments = await Appointment.find({ userId: req.user._id })
      .populate({
        path: 'physiotherapistId',
        populate: {
          path: 'userId',
          select: 'name email'
        }
      })
      .sort({ date: -1 });

    console.log(`Found ${appointments.length} appointments for user`);
    res.status(200).json({
      success: true,
      data: appointments
    });
  } catch (error) {
    console.error('Error in getMyAppointments:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reschedule appointment
// @route   PUT /api/appointments/:id/reschedule
// @access  Protected
const rescheduleAppointment = async (req, res) => {
  try {
    const { date, physiotherapistId } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user owns the appointment (or is admin)
    if (appointment.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot reschedule a cancelled appointment' });
    }

    // Date Validation
    if (date) {
      const newDateObj = new Date(date);
      if (newDateObj.getTime() < Date.now()) {
        return res.status(400).json({ message: 'Cannot reschedule to a past date' });
      }
    }

    const oldPhysioId = appointment.physiotherapistId;
    const oldDate = appointment.date;

    // Update fields
    if (date) appointment.date = date;
    if (physiotherapistId) appointment.physiotherapistId = physiotherapistId;

    const updatedAppointment = await appointment.save();

    // Populate physio details for frontend Let's just respond first.
    await updatedAppointment.populate({
      path: 'physiotherapistId',
      select: 'specialization userId',
      populate: {
        path: 'userId',
        select: 'name'
      }
    });

    // Notify User
    await sendNotification({
      userId: req.user._id,
      role: 'user',
      title: 'Appointment Rescheduled',
      message: `Your appointment has been rescheduled to ${new Date(updatedAppointment.date).toLocaleString()}.`,
      type: 'appointment',
      relatedEntityId: updatedAppointment._id
    });

    // Notify Physiotherapist(s)
    if (physiotherapistId && physiotherapistId !== oldPhysioId.toString()) {
      // Physio changed
      const oldPhysioDoc = await Physiotherapist.findById(oldPhysioId);
      if (oldPhysioDoc) {
        await sendNotification({
          userId: oldPhysioDoc.userId,
          role: 'physiotherapist',
          title: 'Appointment Reassigned',
          message: `Your appointment on ${new Date(oldDate).toLocaleString()} was reassigned to another physiotherapist.`,
          type: 'appointment',
          relatedEntityId: updatedAppointment._id
        });
        emitEvent(oldPhysioDoc.userId.toString(), 'appointment_cancelled', {
          appointmentId: updatedAppointment._id
        });
      }

      const newPhysioDoc = await Physiotherapist.findById(physiotherapistId);
      if (newPhysioDoc) {
        await sendNotification({
          userId: newPhysioDoc.userId,
          role: 'physiotherapist',
          title: 'New Appointment Assigned',
          message: `You have a new rescheduled appointment on ${new Date(updatedAppointment.date).toLocaleString()}.`,
          type: 'appointment',
          relatedEntityId: updatedAppointment._id
        });
        emitEvent(newPhysioDoc.userId.toString(), 'appointment_booked', {
          date: updatedAppointment.date
        });
      }
    } else {
      // Same Physio, just changed date
      const physioDoc = await Physiotherapist.findById(updatedAppointment.physiotherapistId);
      if (physioDoc) {
        await sendNotification({
          userId: physioDoc.userId,
          role: 'physiotherapist',
          title: 'Appointment Rescheduled',
          message: `Your appointment on ${new Date(oldDate).toLocaleString()} was rescheduled to ${new Date(updatedAppointment.date).toLocaleString()}.`,
          type: 'appointment',
          relatedEntityId: updatedAppointment._id
        });
        // Trigger a generic event to refresh
        emitEvent(physioDoc.userId.toString(), 'appointment_booked', {
          date: updatedAppointment.date
        });
      }
    }

    res.json({
      success: true,
      message: 'Appointment rescheduled successfully',
      data: updatedAppointment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark appointment as completed
// @route   PATCH /api/appointments/:id/complete
// @access  Protected (Physio/Admin)
const markAppointmentCompleted = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check authorization
    if (appointment.physiotherapistId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
       // Also allow if the user is the physio linked via Physiotherapist model
       const physioProfile = await Physiotherapist.findOne({ userId: req.user._id });
       if (!physioProfile || physioProfile._id.toString() !== appointment.physiotherapistId.toString()) {
         return res.status(403).json({ message: 'Not authorized to complete this appointment' });
       }
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({ message: `Cannot complete appointment with status: ${appointment.status}` });
    }

    appointment.status = 'completed';
    appointment.completedAt = new Date();
    appointment.completedBy = req.user._id;
    await appointment.save();

    // Notify User
    await sendNotification({
      userId: appointment.userId,
      role: 'user',
      title: 'Appointment Completed',
      message: 'Your appointment has been marked as completed. Please leave feedback.',
      type: 'appointment',
      relatedEntityId: appointment._id
    });

    res.json({ success: true, message: 'Appointment marked as completed', data: appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Report no-show for an appointment
// @route   POST /api/appointments/:id/report-no-show
// @access  Protected
const reportNoShow = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate('userId', 'name email');
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // Check timing: Can only report after the appointment time has started
    const appointmentTime = new Date(appointment.date).getTime();
    if (Date.now() < appointmentTime) {
      return res.status(400).json({ message: 'Can only report no-show after appointment time starts' });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({ message: `Cannot report no-show for appointment with status: ${appointment.status}` });
    }

    let reportedBy = '';
    if (req.user._id.toString() === appointment.userId.toString()) {
      reportedBy = 'patient';
      appointment.missedBy = 'physiotherapist';
    } else {
      // Find physio doc to verify it's the right physio reporting
      const physio = await Physiotherapist.findOne({ userId: req.user._id });
      if (physio && physio._id.toString() === appointment.physiotherapistId.toString()) {
        reportedBy = 'physiotherapist';
        appointment.missedBy = 'patient';
      }
    }

    if (!reportedBy) {
      return res.status(403).json({ message: 'Not authorized to report no-show for this appointment' });
    }

    // AUTOMATED REFUND LOGIC IF PHYSIO MISSED
    let refundStatus = 'not_applicable';
    let refundAmount = 0;
    
    // Get Physio info for the emails
    const physioDoc = await Physiotherapist.findById(appointment.physiotherapistId).populate('userId', 'name email');
    const physioUser = physioDoc ? physioDoc.userId : null;
    const physioName = physioUser ? physioUser.name : 'Unknown';

    if (reportedBy === 'patient') {
      // 100% Automatic Refund to Patient
      if (appointment.paymentIntentId) {
        try {
          refundAmount = appointment.amount;
          await stripe.refunds.create({
            payment_intent: appointment.paymentIntentId,
            amount: refundAmount,
          });
          refundStatus = 'refunded';
          appointment.paymentStatus = 'refunded';
          appointment.refundAmount = refundAmount;
          appointment.refundPercentage = 100;
          appointment.refundStatus = 'refunded';

          // Send Refund Email to Patient
          await sendPhysioNoShowRefundEmail(
            appointment.userId.email,
            appointment.userId.name,
            physioName,
            (refundAmount / 100).toFixed(2)
          );

          // Send Alert Email to Physio
          if (physioUser) {
            await sendPhysioMissedAlertEmail(
              physioUser.email,
              physioName,
              appointment.userId.name,
              new Date(appointment.date).toLocaleString()
            );
          }
        } catch (error) {
          console.error('[No-Show] Stripe refund failed:', error);
          refundStatus = 'failed';
          appointment.refundStatus = 'failed';
        }
      }
    } else if (reportedBy === 'physiotherapist') {
      // No refund if Patient missed
      await sendPatientMissedNoRefundEmail(
        appointment.userId.email,
        appointment.userId.name,
        physioName,
        new Date(appointment.date).toLocaleString()
      );
    }

    appointment.status = 'missed';
    appointment.completedAt = new Date();
    appointment.completedBy = req.user._id;
    await appointment.save();

    // Notify Admin to investigate
    const admins = await getAdminUsers();
    for (const admin of admins) {
      await sendNotification({
        userId: admin._id,
        role: 'admin',
        title: 'Appointment No-Show Reported',
        message: `${reportedBy} reported a no-show for appointment on ${new Date(appointment.date).toLocaleString()}. Refund Status: ${refundStatus}.`,
        type: 'appointment',
        relatedEntityId: appointment._id
      });

      // Also send email to admin
      await sendNoShowAlertToAdmin(
        admin.email,
        reportedBy,
        new Date(appointment.date).toLocaleString(),
        appointment.userId.name,
        physioName
      );
    }

    res.json({
      success: true,
      message: reportedBy === 'patient' 
        ? `No-show reported. A 100% refund has been processed because the physiotherapist was unavailable.`
        : 'No-show reported. As per policy, no refund is applicable for patient missed appointments.',
      status: 'missed',
      refundStatus
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Redirect to Google Meet with timing check
// @route   GET /api/appointments/join/:id
// @access  Public (from Email)
const joinAppointment = async (req, res) => {
  try {
    // Basic ID check
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).send('<h1>Invalid Link</h1><p>The appointment ID is malformed.</p>');
    }

    const appointment = await Appointment.findById(req.params.id).populate('physiotherapistId');
    if (!appointment) {
      return res.status(404).send('<h1>Appointment Not Found</h1><p>We could not find this appointment in our system.</p>');
    }

    if (appointment.status !== 'booked') {
      return res.status(400).send(`<h1>Session Not Active</h1><p>This appointment is currently: <b>${appointment.status}</b>.</p>`);
    }

    const now = new Date();
    const appointmentTime = new Date(appointment.date);
    
    // Window: 10 minutes before start, up to 90 minutes after start
    const startTimeWindow = new Date(appointmentTime.getTime() - 10 * 60 * 1000);
    const endTimeWindow = new Date(appointmentTime.getTime() + 90 * 60 * 1000);

    if (now < startTimeWindow) {
      return res.status(403).send(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h1 style="color: #16A34A;">Too Early!</h1>
          <p>Your session with Dr. ${appointment.physiotherapistId.userId ? 'Physiotherapist' : 'the Doctor'} starts at <b>${appointmentTime.toLocaleString()}</b>.</p>
          <p>This link will become active 10 minutes before the start time.</p>
          <a href="/" style="color: #16A34A; text-decoration: none;">Go back to PostureAware</a>
        </div>
      `);
    }

    if (now > endTimeWindow) {
      return res.status(403).send(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h1 style="color: #EF4444;">Session Expired</h1>
          <p>This appointment was scheduled for <b>${appointmentTime.toLocaleString()}</b> and is no longer active.</p>
          <p>If you missed your session, please contact support or your physiotherapist.</p>
        </div>
      `);
    }

    // If we reach here, the timing is right!
    const physioDoc = await Physiotherapist.findById(appointment.physiotherapistId._id);
    if (!physioDoc || !physioDoc.googleMeetLink) {
      return res.status(404).send('<h1>Meeting Link Missing</h1><p>The physiotherapist has not set up their meeting room yet.</p>');
    }

    // Redirect to the actual Google Meet link
    res.redirect(physioDoc.googleMeetLink);

  } catch (error) {
    res.status(500).send(`<h1>Error</h1><p>${error.message}</p>`);
  }
};

module.exports = {
  createAppointment,
  cancelAppointment,
  getMyAppointments,
  rescheduleAppointment,
  getAdminCancellations,
  checkRefundEligibility,
  markAppointmentCompleted,
  reportNoShow,
  checkAndCompleteAppointments,
  joinAppointment
};