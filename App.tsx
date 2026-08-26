import 'react-native-gesture-handler';
import React from 'react';
import { StyleSheet, StatusBar, SafeAreaView, Platform } from 'react-native';
import AppNavigator from './navigation/AppNavigator';
import { MembershipProvider } from './context/MembershipContext';
import { SocketProvider } from './context/SocketContext';

export default function App() {
  return (
    <SocketProvider>
      <MembershipProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" />
          <AppNavigator />
        </SafeAreaView>
      </MembershipProvider>
    </SocketProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
