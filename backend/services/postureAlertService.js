
const { sendNotification } = require('./notificationService');

// Track bad posture duration per user (in-memory for now)
const badPostureTrackers = {}; // { userId: { startTime: Date, lastAlertTime: Date, posture: string } }

// Configuration
const BAD_POSTURE_ALERT_THRESHOLD = 60000; // 1 minute in ms
const MIN_TIME_BETWEEN_ALERTS = 300000; // 5 minutes in ms between consecutive alerts

/**
 * Check posture and send alert if bad posture is maintained for too long
 * @param {string} userId
 * @param {string} currentPosture
 */
const checkAndSendPostureAlert = async (userId, currentPosture) => {
  // Only track non-ideal postures
  const isBadPosture = currentPosture && !currentPosture.toLowerCase().includes('ideal') && currentPosture !== 'Unknown';
  
  if (!isBadPosture) {
    // Reset tracker if posture is good
    delete badPostureTrackers[userId];
    return;
  }
  
  // Initialize or update tracker
  const now = new Date();
  if (!badPostureTrackers[userId]) {
    badPostureTrackers[userId] = {
      startTime: now,
      lastAlertTime: null,
      posture: currentPosture
    };
    console.log(`[Posture Alert] Started tracking bad posture for user ${userId}`);
    return;
  }
  
  const tracker = badPostureTrackers[userId];
  const timeInBadPosture = now - tracker.startTime;
  
  // Check if user has been in bad posture long enough to trigger an alert
  if (timeInBadPosture >= BAD_POSTURE_ALERT_THRESHOLD) {
    // Check if enough time has passed since last alert
    const timeSinceLastAlert = tracker.lastAlertTime ? now - tracker.lastAlertTime : Infinity;
    
    if (timeSinceLastAlert >= MIN_TIME_BETWEEN_ALERTS) {
      // Send alert
      try {
        await sendNotification({
          userId,
          role: 'user',
          title: '⚠️ Posture Alert!',
          message: `You've been in ${currentPosture} for more than ${Math.round(timeInBadPosture / 1000 / 60)} minute(s). Please adjust your posture!`,
          type: 'posture'
        });
        
        tracker.lastAlertTime = now;
        console.log(`[Posture Alert] Sent alert to user ${userId} for posture: ${currentPosture}`);
        
        // Emit socket event for real-time alert
        try {
          const { emitEvent } = require('../utils/socketService');
          emitEvent(userId.toString(), 'posture-alert', {
            title: '⚠️ Posture Alert!',
            message: `You've been in ${currentPosture} for more than ${Math.round(timeInBadPosture / 1000 / 60)} minute(s). Please adjust your posture!`,
            posture: currentPosture
          });
        } catch (socketError) {
          console.error('[Posture Alert] Error emitting socket event:', socketError);
        }
        
      } catch (error) {
        console.error('[Posture Alert] Error sending notification:', error);
      }
    }
  }
};

module.exports = {
  checkAndSendPostureAlert
};
