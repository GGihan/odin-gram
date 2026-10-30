import { RequestStatus } from '../../generated/prisma/enums';
import { BadRequestError, NotFoundError } from '../errors/app.error';
import { prisma } from '../lib/prisma';

export function assertNotSelf(
  sourceId: string,
  targetId: string,
  action = 'follow',
): void {
  if (sourceId === targetId) {
    throw new BadRequestError(`Cannot ${action} yourself`);
  }
}

export async function assertUserExists(userId: string): Promise<void> {
  const exists = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!exists) {
    throw new NotFoundError('User not found');
  }
}

export async function assertNoExistingFollow(
  sourceId: string,
  targetId: string,
): Promise<void> {
  const existingFollow = await prisma.follow.findUnique({
    where: {
      sourceId_targetId: {
        sourceId,
        targetId,
      },
    },
    select: { status: true },
  });

  if (!existingFollow) return;

  switch (existingFollow.status) {
    case RequestStatus.PENDING:
      throw new BadRequestError('Follow request is already pending');
    case RequestStatus.ACCEPTED:
      throw new BadRequestError('Already following user');
    default:
      break;
  }
}
