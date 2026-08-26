const socketIo = require('socket.io');

let io;

const init = (server) => {
  io = socketIo(server, {
    cors: {
      origin: '*', // Allow all origins (for mobile app)
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join a room based on User ID (for private notifications)
    socket.on('join_room', (userId) => {
      if (userId) {
        socket.join(userId);
        console.log(`User ${userId} joined room ${userId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

// Helper function to emit events
const emitEvent = (userId, event, data) => {
  try {
    const ioInstance = getIO();
    // Emit to specific user room
    ioInstance.to(userId).emit(event, data);
    console.log(`Emitted ${event} to ${userId}`);
  } catch (error) {
    console.error('Socket emission error:', error);
  }
};

module.exports = {
  init,
  getIO,
  emitEvent
};
