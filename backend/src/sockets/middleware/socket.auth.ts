import { sessionMiddleware } from '../../config/session';
import configuredPassport from '../../config/passport';
import type { IOServer, IOSocket } from '../socket';
import type { NextFunction, Request, RequestHandler, Response } from 'express';

type SocketNext = (err?: Error) => void;

// Bridge standard Express middleware to Socket.IO's internal request
const wrap =
  (middleware: RequestHandler) => (socket: IOSocket, next: SocketNext) =>
    middleware(socket.request as Request, {} as Response, next as NextFunction);

export const registerSocketAuth = (io: IOServer) => {
  io.use(wrap(sessionMiddleware));

  io.use(wrap(configuredPassport.initialize()));
  io.use(wrap(configuredPassport.session()));

  // Authenticate the socket
  io.use((socket, next: SocketNext) => {
    const req = socket.request as Request;

    if (!req.user) {
      return next(new Error('Unauthorized: No active session found'));
    }

    socket.data.user = req.user; // Attach user directly to socket data instance
    return next();
  });
};
