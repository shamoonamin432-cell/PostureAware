import React from 'react';
import ChatScreen from './ChatScreen';

export default function PatientChatWrapper({ navigation }: { navigation: any }) {
  return <ChatScreen onBack={() => navigation.navigate('PatientHome')} />;
}
