import cors from 'cors';
import type { CorsOptions } from 'cors';
import { env } from './env';

const allowedOrigins: string[] = [];

if (env.FRONTEND_URL) {
  allowedOrigins.push(env.FRONTEND_URL);
}

if (env.PORTFOLIO_URL) {
  allowedOrigins.push(env.PORTFOLIO_URL);
}

// Add local origins ONLY when not in production
if (!env.isProduction) {
  allowedOrigins.push(
    'http://localhost:5174',
    'http://localhost:5173',
    'http://localhost:4173',
  );
}

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl requests, or Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy'));
    }
  },
  credentials: true, // Required to send HttpOnly cookies or authorization headers
  optionsSuccessStatus: 200,
};

export const corsOptionsMiddleware = cors(corsOptions);
