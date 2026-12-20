import { Router, type RequestHandler } from 'express';
import { prisma } from '../lib/prisma';
import { ServiceUnavailableError } from '../errors/app.error';
import { healthLimiter } from '../config/rate-limiter';

const getHealthCheck: RequestHandler = async (req, res) => {
  try {
    // Lightweight query to verify the DB connection is actually alive
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (error) {
    console.error('Healthcheck failed:', error);
    throw new ServiceUnavailableError('Database unreachable');
  }
};

export const healthRouter = Router();

healthRouter.get('/', healthLimiter, getHealthCheck);
