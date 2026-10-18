import session from 'express-session';
import { PrismaSessionStore } from '@quixo3/prisma-session-store';
import { prisma } from '../lib/prisma'; 
import { env } from './env';

const secret = process.env.SESSION_SECRET;

if (!secret) {
  throw new Error("Missing required environment variable: SESSION_SECRET");
}

export const sessionMiddleware = session({
  name: 'sid',
  store: new PrismaSessionStore(prisma, {
    checkPeriod: 2 * 60 * 1000,
    dbRecordIdIsSessionId: true,
    dbRecordIdFunction: undefined,
  }),
  secret: secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: env.isProduction ? 'none' : 'lax',
    secure: env.isProduction,
    // enable to keep cookie-based sessions functional across Incognito
    partitioned: env.isProduction,
  },
});