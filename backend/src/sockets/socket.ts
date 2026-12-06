import { Server, Socket, type DefaultEventsMap } from 'socket.io';
import type { Server as HttpServer } from 'node:http';
import { corsOptions } from '../config/cors';
import type { UserSummary } from '../projections/user.projections';
import { registerSocketAuth } from './middleware/auth';

export interface SocketData {
  user: UserSummary;
}

export type IoServer = Server<
  DefaultEventsMap,
  DefaultEventsMap,
  DefaultEventsMap,
  SocketData
>;

export type IoSocket = Socket<
  DefaultEventsMap,
  DefaultEventsMap,
  DefaultEventsMap,
  SocketData
>;

let io: IoServer | null = null;

export const initSocketServer = (server: HttpServer) => {
  io = new Server<IoServer>(server, {
    cors: corsOptions,
    transports: ['websocket'],
  });

  // Attach handshake authentication
  registerSocketAuth(io);

  // Bind handlers on successful connection
  io.on('connection', (socket: IoSocket) => {
    // registerPresenceHandlers(io, socket);
    // registerChatHandlers(io, socket);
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
