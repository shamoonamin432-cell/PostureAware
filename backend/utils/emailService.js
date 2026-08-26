const nodemailer = require('nodemailer');
const User = require('../models/User');

/**
 * Send Email using Nodemailer
 * Requires EMAIL_USER and EMAIL_PASS in .env
 */
const sendEmail = async ({ to, subject, text }) => {
  try {
    // Check user preference for email notifications
    const user = await User.findOne({ email: to });
    if (user && user.emailNotifications === false) {
      console.log(`[Email Service] Email skipped for ${to} (User disabled email notifications)`);
      return true; // Return true as if it was sent successfully
    }

    // Check if credentials exist
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || process.env.EMAIL_USER === 'your_email@gmail.com') {
      console.log('⚠️ [Email Service] Missing credentials in .env');
      console.log('   Please set EMAIL_USER and EMAIL_PASS to send real emails.');
      console.log('   Simulating email sending...');
      console.log(`   To: ${to}`);
      console.log(`   Subject: ${subject}`);
      console.log(`   Body: ${text}`);
      return true; // Return success to allow flow to continue in dev
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail', // or use host/port for other providers
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ [Email Service] Email sent: ' + info.response);
    return true;

  } catch (error) {
    console.error('❌ [Email Service] Error sending email:', error);
    // Return false or throw error depending on how strict we want to be
    // For now, let's return false so the controller knows it failed
    return false; 
  }
};

/**
 * Notify Physiotherapist about Google Meet setup after registration
 */
const sendPhysioRegistrationEmail = async (email, name) => {
  const subject = 'Welcome to PostureAware - Setup Your Online Clinic';
  const text = `Hi Dr. ${name},

Welcome to PostureAware! Your profile has been created and is now pending admin approval.

Since we offer online consultations, please ensure you have a Google Meet account set up using this email address (${email}).

We have received your Google Meet link. Patients will use this link to join your sessions once your account is approved.

Best regards,
PostureAware Team`;

  return await sendEmail({ to: email, subject, text });
};

/**
 * Notify User and Physio about a new appointment with Google Meet details
 */
const sendAppointmentConfirmationEmail = async (userEmail, userName, physioEmail, physioName, date, time, appointmentId) => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  const joinUrl = `${baseUrl}/api/appointments/join/${appointmentId}`;

  // To User
  const userSubject = 'Appointment Confirmed - PostureAware';
  const userText = `Hi ${userName},

Your appointment with Dr. ${physioName} has been confirmed!

Date: ${date}
Time: ${time}
Location: Google Meet (Online)

You can join the session using this secure link: ${joinUrl}

Important Security Note:
This link will only become active 10 minutes before your scheduled appointment time and will expire after the session ends.

Please make sure to join 5 minutes before your selected slot.

Best regards,
PostureAware Team`;

  await sendEmail({ to: userEmail, subject: userSubject, text: userText });

  // To Physio
  const physioSubject = 'New Appointment Booking - PostureAware';
  const physioText = `Hi Dr. ${physioName},

A new appointment has been booked with you by ${userName}.

Date: ${date}
Time: ${time}
Patient: ${userName}

You can join the session using your dashboard or this link: ${joinUrl}

Please be ready on Google Meet at the scheduled time.

Best regards,
PostureAware Team`;

  await sendEmail({ to: physioEmail, subject: physioSubject, text: physioText });
};

/**
 * Send Reminder Email 5 minutes before appointment
 */
const sendAppointmentReminderEmail = async (userEmail, userName, physioEmail, physioName, time, appointmentId) => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  const joinUrl = `${baseUrl}/api/appointments/join/${appointmentId}`;

  // To User
  const userSubject = 'Reminder: Your Appointment Starts in 5 Minutes - PostureAware';
  const userText = `Hi ${userName},

This is a friendly reminder that your appointment with Dr. ${physioName} starts in 5 minutes!

Time: ${time}
Location: Google Meet

Join now using this secure link: ${joinUrl}

Best regards,
PostureAware Team`;

  await sendEmail({ to: userEmail, subject: userSubject, text: userText });

  // To Physio
  const physioSubject = 'Reminder: Appointment Starts in 5 Minutes - PostureAware';
  const physioText = `Hi Dr. ${physioName},

Your appointment with ${userName} starts in 5 minutes.

Time: ${time}
Patient: ${userName}

Join now: ${joinUrl}

Please be ready on Google Meet.

Best regards,
PostureAware Team`;

  await sendEmail({ to: physioEmail, subject: physioSubject, text: physioText });
};

/**
 * Notify Admin about a reported No-Show
 */
const sendNoShowAlertToAdmin = async (adminEmail, reportedBy, appointmentDate, userName, physioName) => {
  const subject = 'ALERT: Appointment No-Show Reported - PostureAware';
  const text = `Hi Admin,

A No-Show has been reported for an appointment.

Reported By: ${reportedBy}
Appointment Date: ${appointmentDate}
Patient: ${userName}
Physiotherapist: ${physioName}

Please investigate this case for potential refund or rescheduling.

Best regards,
PostureAware System`;

  return await sendEmail({ to: userEmail, subject, text });
};

/**
 * Notify Patient about a No-Show by Physio and Automatic Refund
 */
const sendPhysioNoShowRefundEmail = async (userEmail, userName, physioName, amount) => {
  const subject = 'Refund Processed: Physiotherapist No-Show - PostureAware';
  const text = `Hi ${userName},

We apologize for the inconvenience. Your physiotherapist, Dr. ${physioName}, did not join the scheduled session.

As per our policy, a 100% refund of PKR ${amount} has been processed automatically to your original payment method.

The amount should reflect in your account within 5-10 business days.

Best regards,
PostureAware Team`;

  return await sendEmail({ to: userEmail, subject, text });
};

/**
 * Notify Physio about a No-Show reported by Patient
 */
const sendPhysioMissedAlertEmail = async (physioEmail, physioName, userName, date) => {
  const subject = 'Missed Appointment Alert - PostureAware';
  const text = `Hi Dr. ${physioName},

The patient, ${userName}, reported that you were not available for the appointment on ${date}.

An automatic refund has been processed for the patient. Please ensure you are available for your scheduled sessions to avoid penalties.

Best regards,
PostureAware Team`;

  return await sendEmail({ to: physioEmail, subject, text });
};

/**
 * Notify Patient about a No-Show reported by Physio (No Refund)
 */
const sendPatientMissedNoRefundEmail = async (userEmail, userName, physioName, date) => {
  const subject = 'Missed Appointment: No Refund Applicable - PostureAware';
  const text = `Hi ${userName},

Your physiotherapist, Dr. ${physioName}, reported that you did not join the appointment on ${date}.

As per our no-show policy, no refund is applicable for missed appointments where the patient fails to join.

Best regards,
PostureAware Team`;

  return await sendEmail({ to: adminEmail, subject, text });
};

/**
 * Notify User/Admin/Physio about a successful login
 */
const sendLoginNotificationEmail = async (email, name, role) => {
  const subject = 'Security Alert: New Login to Your PostureAware Account';
  const now = new Date();
  const date = now.toLocaleDateString();
  const time = now.toLocaleTimeString();
  
  const text = `Hi ${name},

This is to notify you that a new login was detected for your PostureAware account.

Role: ${role.charAt(0).toUpperCase() + role.slice(1)}
Date: ${date}
Time: ${time}

If this was you, you can safely ignore this email. If you did not authorize this login, please change your password immediately and contact support.

Best regards,
PostureAware Security Team`;

  return await sendEmail({ to: email, subject, text });
};

module.exports = { 
  sendEmail, 
  sendPhysioRegistrationEmail, 
  sendAppointmentConfirmationEmail,
  sendAppointmentReminderEmail,
  sendNoShowAlertToAdmin,
  sendPhysioNoShowRefundEmail,
  sendPhysioMissedAlertEmail,
  sendPatientMissedNoRefundEmail,
  sendLoginNotificationEmail
};
