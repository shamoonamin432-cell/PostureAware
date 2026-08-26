const { Expo } = require('expo-server-sdk');
const Notification = require('../models/Notification');
const User = require('../models/User');

const expo = new Expo();

/**
 * Send a centralized notification (In-App + Push)
 * @param {Object} params
 * @param {string} params.userId - Recipient User ID
 * @param {string} params.role - Recipient Role (user/patient, physio, admin)
 * @param {string} params.title - Notification Title
 * @param {string} params.message - Notification Body
 * @param {string} params.type - Type: 'appointment', 'refund', 'membership', 'system'
 * @param {string} [params.relatedEntityId] - Optional ID of related entity
 */
const sendNotification = async ({ userId, role, title, message, type, relatedEntityId }) => {
  try {
    // 1. Save In-App Notification to MongoDB
    const notification = await Notification.create({
      userId,
      role,
      title,
      message,
      type,
      relatedEntityId,
    });

    console.log(`[Notification] Saved to DB: ${notification._id}`);

    // 2. Fetch User to get Push Token and Preferences
    const user = await User.findById(userId);
    if (!user) {
      console.log(`[Notification] User ${userId} not found`);
      return notification;
    }

    // Check if user has disabled push notifications
    if (user.pushNotifications === false) {
      console.log(`[Notification] Push notifications disabled for user ${userId}`);
      return notification;
    }

    if (!user.expoPushToken) {
      console.log(`[Notification] No push token for user ${userId}`);
      return notification;
    }

    // 3. Send Push Notification via Expo
    if (!Expo.isExpoPushToken(user.expoPushToken)) {
      console.error(`[Notification] Invalid Expo push token for user ${userId}: ${user.expoPushToken}`);
      return notification;
    }

    const messages = [];
    messages.push({
      to: user.expoPushToken,
      sound: 'default',
      title: title,
      body: message,
      data: { 
        type, 
        relatedEntityId, 
        notificationId: notification._id 
      },
    });

    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];

    for (let chunk of chunks) {
      try {
        let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      } catch (error) {
        console.error('[Notification] Error sending push chunk', error);
      }
    }

    // Optional: Process tickets to check for errors (e.g., DeviceNotRegistered)
    // For now, we just log them
    console.log('[Notification] Push tickets:', tickets);

    return notification;

  } catch (error) {
    console.error('[Notification] Error in sendNotification:', error);
    // Don't throw, so we don't break the main flow calling this service
    return null;
  }
};

module.exports = {
  sendNotification,
};
