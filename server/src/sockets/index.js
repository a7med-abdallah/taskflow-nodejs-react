import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { registerAuthHandlers, socketAuth } from './socketAuth.js';
import { registerRoomHandlers, rooms } from './rooms.js';

let io;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  });

  // 1) Check the access token before accepting the connection
  io.use(socketAuth);

  io.on('connection', (socket) => {
    const { userId } = socket.data;
    logger.debug({ userId, socketId: socket.id }, 'Socket connected');

    // 2) Every user has a private room (for personal notifications)
    socket.join(rooms.user(userId));

    // 3) Register event handlers
    registerAuthHandlers(socket);
    registerRoomHandlers(socket);

    socket.on('disconnect', (reason) => {
      logger.debug({ userId, socketId: socket.id, reason }, 'Socket disconnected');
    });
  });

  return io;
}

// Use it from services to send events, e.g. getIO().to(rooms.board(id)).emit('task:moved', task)
export function getIO() {
  if (!io) {
    throw new Error('Socket.io has not been initialized');
  }
  return io;
}
