
import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, USER_ID_KEY } from '../config/api';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinUserRoom: (userId: string) => void;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  joinUserRoom: () => {},
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const joinUserRoom = async (userId: string) => {
    if (socket) {
      socket.emit('join_room', userId);
    }
  };

  useEffect(() => {
    // Initialize socket
    const newSocket = io(API_BASE_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    newSocket.on('connect', () => {
      console.log('Socket connected!');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected!');
      setIsConnected(false);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Auto join user room when user logs in
  useEffect(() => {
    const checkAndJoinRoom = async () => {
      const userId = await AsyncStorage.getItem(USER_ID_KEY);
      if (userId && socket) {
        joinUserRoom(userId);
      }
    };
    checkAndJoinRoom();
  }, [socket]);

  return (
    <SocketContext.Provider value={{ socket, isConnected, joinUserRoom }}>
      {children}
    </SocketContext.Provider>
  );
};
