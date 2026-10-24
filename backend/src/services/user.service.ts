import {
  publicUserSelect,
  type PublicUser,
} from '../../prisma/projections/user.projections';
import { prisma } from '../lib/prisma';

export const userService = {
  async searchUser(userId: string, search: string): Promise<PublicUser[]> {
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
      select: publicUserSelect,
      take: 20,
    });

    return users;
  },
};
