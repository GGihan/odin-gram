import { Server, Socket, type DefaultEventsMap } from 'socket.io';
import type { Server as HttpServer } from 'node:http';
import { corsOptions } from '../config/cors';
import { registerSocketAuth } from './middleware/socket.auth';
import { getUserRoom } from './rooms';
import type { ServerToClientEvents, SocketData } from './event.types';

export type IOServer = Server<
  DefaultEventsMap,
  // ClientToServerEvents
  ServerToClientEvents,
  DefaultEventsMap,
  SocketData
>;

export type IOSocket = Socket<
  DefaultEventsMap,
  // ClientToServerEvents
  ServerToClientEvents,
  DefaultEventsMap,
  SocketData
>;

let io: IOServer | null = null;

export const initSocketServer = (server: HttpServer) => {
  io = new Server<IOServer>(server, {
    cors: corsOptions,
    transports: ['websocket'],
  });

  // Attach handshake authentication
  registerSocketAuth(io);

  // Bind handlers on successful connection
  io.on('connection', async (socket: IOSocket) => {
    // registerPresenceHandlers(io, socket);
    // registerChatHandlers(io, socket);
    try {
      const userId = socket.data.user.id;
      await socket.join(getUserRoom(userId));
    } catch (err) {
      console.error('Failed to join user room:', err);
      socket.disconnect(true);
    }
  });

  return io;
};

// Setting IO for mockIO testing
// export const setIO = (instance) => {
//   io = instance;
// };

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized yet!');
  }
  return io;
};
