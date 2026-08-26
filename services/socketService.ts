import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from '../config/api';
import { authService } from './authService';

// Remove /api from base URL for socket connection if it exists
// Assuming API_BASE_URL is something like "http://192.168.1.15:5000/api"
// We need "http://192.168.1.15:5000"
const SOCKET_URL = API_BASE_URL.replace('/api', '');

class SocketService {
  private socket: Socket | null = null;
  private userId: string | null = null;

  async connect() {
    try {
      this.userId = await authService.getUserId();

      if (!this.userId) {
        console.warn('SocketService: No user ID found, skipping connection');
        return;
      }

      if (this.socket?.connected) {
        console.log('SocketService: Already connected');
        return;
      }

      console.log('SocketService: Connecting to', SOCKET_URL);

      this.socket = io(SOCKET_URL, {
        transports: ['websocket'],
        forceNew: true,
      });

      this.socket.on('connect', () => {
        console.log('SocketService: Connected', this.socket?.id);
        // Join the user's private room
        this.socket?.emit('join_room', this.userId);
      });

      this.socket.on('disconnect', () => {
        console.log('SocketService: Disconnected');
      });

      this.socket.on('connect_error', (err) => {
        console.error('SocketService: Connection Error', err);
      });

    } catch (error) {
      console.error('SocketService: Init Error', error);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  on(event: string, callback: (data: any) => void) {
    if (!this.socket) {
      console.warn('SocketService: Socket not initialized');
      return;
    }
    this.socket.on(event, callback);
  }

  off(event: string) {
    if (this.socket) {
      this.socket.off(event);
    }
  }
}

export const socketService = new SocketService();
