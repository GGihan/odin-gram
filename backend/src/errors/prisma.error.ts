import { Prisma } from '../../generated/prisma/client';
import {
  AppError,
  BadRequestError,
  ConflictError,
  NotFoundError,
} from './app.error';

export function handlePrismaError(err: unknown): AppError | null {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError)) {
    return null;
  }

  switch (err.code) {
    case 'P2025':
      return new NotFoundError('Resource not found');
    case 'P2002':
      return new ConflictError('A record with this value already exists');
    case 'P2003':
      return new BadRequestError('Referenced resource does not exist');
    default:
      return new AppError('Internal database error');
  }
}
