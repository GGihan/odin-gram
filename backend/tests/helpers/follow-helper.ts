import { RequestStatus } from '../../generated/prisma/enums';
import { prisma } from '../../src/lib/prisma';

export const followTestHelper = {
  async createFollow(
    userId: string,
    targetId: string,
    status: RequestStatus = RequestStatus.ACCEPTED,
  ) {
    return await prisma.follow.create({
      data: {
        status,
        followerId: userId,
        followingId: targetId,
      },
    });
  },
};
