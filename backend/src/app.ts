import 'dotenv/config';
import express from 'express';
import { corsOptionsMiddleware } from './config/cors';
import configuredPassport from './config/passport';
import { sessionMiddleware } from './config/session';
import { handleError } from './errors/handle.error';
import testRouter from './routes/test.router';
import authRouter from './routes/auth.router';
import profileRouter from './routes/profile.router';
import userRouter from './routes/user.router';
import postRouter from './routes/post.router';
import { commentRouter } from './routes/comment.router';
import followRouter from './routes/follow.router';
import attachmentRouter from './routes/attachment.router';
import { healthRouter } from './routes/health.router';

const app = express();

// Trust the immediate frontmost proxy (e.g., Render built-in ingress router)
app.set('trust proxy', 1);

// CORS middleware
app.use(corsOptionsMiddleware);
// Middleware for form and JSON data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session config
app.use(sessionMiddleware);

// Passport session initialization
// Initialize Passport helpers on req (req.login, req.logout)
app.use(configuredPassport.initialize());
// Read req.session.passport and run deserializeUser -> populates req.user
app.use(configuredPassport.session());

// Routers
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/profiles', profileRouter);
app.use('/api/posts', postRouter);
app.use('/api/comments', commentRouter);
app.use('/api/follows', followRouter);
app.use('/api/attachments', attachmentRouter);
app.use('/api/health', healthRouter);
app.use('/api/test', testRouter);

// All none existing paths here
app.get('*path', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl} - Route not found.`,
  });
});

// Global error handler
app.use(handleError);

export default app;
