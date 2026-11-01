import {
  userPageSelect,
  userSummarySelect,
  type UserPageData,
  type UserSummary,
} from '../projections/user.projections';
import { prisma } from '../lib/prisma';
import { NotFoundError } from '../errors/app.error';
import type { PaginatedResult } from '../types/express';
import type { SearchUserQuery } from '../schemas/user.schema';
import { paginate } from '../helpers/pagination-helpers';

export const userService = {
  async searchUser(
    userId: string,
    query: SearchUserQuery,
  ): Promise<PaginatedResult<UserSummary>> {
    const { search, limit, cursor } = query;

    const result = await prisma.user.findMany({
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
      take: limit + 1,
      skip: cursor ? 1 : 0,
      cursor: cursor
        ? {
            id: cursor,
          }
        : undefined,
      orderBy: { id: 'desc' },
    });

    const { items, hasMore, nextCursor } = paginate({
      result,
      limit,
      cursorKey: 'id',
    });

    return {
      items,
      pagination: {
        hasMore,
        nextCursor,
      },
    };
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
