import {
  userPageSelect,
  userSummarySelect,
  type UserPageData,
  type UserSummary,
} from '../projections/user.projections';
import { prisma } from '../lib/prisma';
import { NotFoundError } from '../errors/app.error';
import type { SearchUserQuery } from '../schemas/user.schema';
import { paginate } from '../helpers/pagination-helpers';
import { buildViewerContext } from '../context/build-context';
import type { ServiceResult } from '../types/service.types';

export const userService = {
  async searchUser(
    userId: string,
    query: SearchUserQuery,
  ): Promise<ServiceResult<UserSummary[]>> {
    const { search, limit, cursor } = query;

    if (!search || search.length === 0) {
      return {
        data: [],
        pagination: {
          hasMore: false,
          nextCursor: null,
        },
        context: {},
      };
    }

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

    const context = await buildViewerContext({
      viewerId: userId,
      userIds: items.map((user) => user.id),
    });

    return {
      data: items,
      pagination: {
        hasMore,
        nextCursor,
      },
      context,
    };
  },

  async getUser(
    targetUserId: string,
    viewerId: string,
  ): Promise<ServiceResult<UserPageData>> {
    const targetUser = await prisma.user.findUnique({
      where: {
        id: targetUserId,
      },
      select: userPageSelect,
    });

    if (!targetUser) {
      throw new NotFoundError('User not found');
    }

    const context = await buildViewerContext({
      viewerId,
      userIds: [targetUser.id],
    });

    return {
      data: targetUser,
      context,
    };
  },
};
