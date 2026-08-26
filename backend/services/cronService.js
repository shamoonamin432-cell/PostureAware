const cron = require('node-cron');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Physiotherapist = require('../models/Physiotherapist');
const { sendAppointmentReminderEmail } = require('../utils/emailService');
const { checkAndCompleteAppointments } = require('../controllers/appointmentController');

const checkExpiredSubscriptions = async () => {
    try {
        const now = new Date();
        // Find users whose subscriptionEndDate is in the past and are still marked as subscribed
        const expiredUsers = await User.find({
            isSubscribed: true,
            subscriptionEndDate: { $lt: now }
        });

        if (expiredUsers.length > 0) {
            console.log(`[Cron] Found ${expiredUsers.length} expired subscriptions. Processing...`);

            for (const user of expiredUsers) {
                user.isSubscribed = false;
                user.subscriptionPlan = null;
                user.subscriptionStartDate = null;
                user.subscriptionEndDate = null;
                user.isPremium = false;
                await user.save();
                console.log(`[Cron] Expired subscription for user ${user.email} (${user._id})`);
            }
        }
    } catch (error) {
        console.error('[Cron] Error checking expired subscriptions:', error);
    }
};

const sendUpcomingAppointmentReminders = async () => {
    try {
        const now = new Date();
        const reminderTime = new Date(now.getTime() + 6 * 60 * 1000); // Check for appointments in the next 6 minutes
        
        // Find appointments that are:
        // 1. Status is 'booked'
        // 2. Reminder hasn't been sent
        // 3. Appointment date is between now and reminderTime
        const upcomingAppointments = await Appointment.find({
            status: 'booked',
            reminderSent: false,
            date: { $gte: now, $lte: reminderTime }
        }).populate('userId', 'name email').populate('physiotherapistId');

        if (upcomingAppointments.length > 0) {
            console.log(`[Cron] Found ${upcomingAppointments.length} upcoming appointments. Sending reminders...`);

            for (const appointment of upcomingAppointments) {
                const physioUser = await User.findById(appointment.physiotherapistId.userId);
                const physioDoc = await Physiotherapist.findById(appointment.physiotherapistId._id);

                if (physioUser && appointment.userId) {
                    const timeString = new Date(appointment.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    
                    await sendAppointmentReminderEmail(
                        appointment.userId.email,
                        appointment.userId.name,
                        physioUser.email,
                        physioUser.name,
                        timeString,
                        appointment._id
                    );

                    // Mark as sent
                    appointment.reminderSent = true;
                    await appointment.save();
                    console.log(`[Cron] Reminder sent for appointment ${appointment._id}`);
                }
            }
        }
    } catch (error) {
        console.error('[Cron] Error sending appointment reminders:', error);
    }
};

// Run every day at midnight (00:00)
// Format: minute hour day(month) month day(week)
const initCronJobs = () => {
    // 0 0 * * * = Run at midnight every day
    cron.schedule('0 0 * * *', () => {
        console.log('[Cron] Running daily subscription expiration check...');
        checkExpiredSubscriptions();
    });

    // Run every minute for appointment reminders
    cron.schedule('* * * * *', () => {
        sendUpcomingAppointmentReminders();
    });

    // Run every 5 minutes for appointments
    cron.schedule('*/5 * * * *', () => {
        console.log('[Cron] Checking for completed appointments...');
        checkAndCompleteAppointments();
    });

    // Also run once on startup just in case
    console.log('[Cron] Initializing jobs...');
    checkExpiredSubscriptions();
    checkAndCompleteAppointments();
    sendUpcomingAppointmentReminders();
};

module.exports = { initCronJobs };
