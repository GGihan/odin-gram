import {
  userPageSelect,
  userSummarySelect,
  type UserPageData,
  type UserSummary,
} from '../projections/user.projections';
import { prisma } from '../lib/prisma';
import { NotFoundError } from '../errors/app.error';

export const userService = {
  async searchUser(userId: string, search: string): Promise<UserSummary[]> {
    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: userId } },
          {
            profile: {
              displayName: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
        ],
      },
      select: userSummarySelect,
      take: 20,
    });

    return users;
  },

  async getUser(userId: string): Promise<UserPageData> {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: userPageSelect,
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  },
};
