import type { RequestHandler } from 'express';
import type { Prisma } from '../../generated/prisma/client';

export type PrismaUserWithProfile = Prisma.UserGetPayload<{
  include: { profile: true };
}>;

export type SessionUser = Omit<PrismaUserWithProfile, 'password'>;

declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends SessionUser {}
  }
}

export type TypedHandler<
  T extends {
    params?: unknown;
    resBody?: unknown;
    reqBody?: unknown;
    query?: unknown;
  },
> = RequestHandler<
  T['params'] extends undefined ? Record<string, string> : T['params'],
  T['resBody'] extends undefined ? unknown : T['resBody'],
  T['reqBody'] extends undefined ? unknown : T['reqBody'],
  T['query'] extends undefined ? unknown : T['query']
>;
