import React, { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePushNotifications } from '../hooks/usePushNotifications';
import { API_URL, TOKEN_KEY } from '../config/api';

export default function NotificationManager() {
  const { expoPushToken } = usePushNotifications();

  useEffect(() => {
    const syncToken = async () => {
      if (!expoPushToken) return;

      try {
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        if (!token) return;

        console.log('Syncing push token to backend:', expoPushToken);

        await fetch(`${API_URL}/notifications/push-token`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: expoPushToken }),
        });
      } catch (error) {
        console.error('Error syncing push token:', error);
      }
    };

    syncToken();
  }, [expoPushToken]);

  return null;
}
