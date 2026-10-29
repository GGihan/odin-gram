import { RequestStatus } from '../../generated/prisma/enums';
import { prisma } from '../lib/prisma';

export const followService = {
  async getFollowedUserIds(
    userId: string,
    status: RequestStatus = RequestStatus.ACCEPTED,
  ) {
    const follows = await prisma.follow.findMany({
      where: {
        sourceId: userId,
        status,
      },
      select: { targetId: true },
    });

    return follows.map((f) => f.targetId);
  },
};
