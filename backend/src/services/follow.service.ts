import { prisma } from '../lib/prisma';

export const followService = {
  async getFollowingUserIds(userId: string) {
    const follows = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });

    return follows.map((f) => f.followingId);
  },
};
