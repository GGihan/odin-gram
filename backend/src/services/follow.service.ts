import { RequestStatus } from '../../generated/prisma/enums';
import { prisma } from '../lib/prisma';

export const followService = {
  async getFollowingUserIds(
    userId: string,
    status: RequestStatus = RequestStatus.ACCEPTED,
  ) {
    const follows = await prisma.follow.findMany({
      where: {
        followerId: userId,
        status,
      },
      select: { followingId: true },
    });

    return follows.map((f) => f.followingId);
  },
};
