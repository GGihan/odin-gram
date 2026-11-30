import { RequestStatus } from '../../generated/prisma/enums';
import { buildViewerContext } from '../context/build-context';
import { assertNotSelf } from '../helpers/guard-helpers';
import { paginate } from '../helpers/pagination-helpers';
import { prisma } from '../lib/prisma';
import {
  followerRecordSelect,
  followingRecordSelect,
  type FollowerRecord,
  type FollowingRecord,
} from '../projections/follow.projection';
import type {
  GetIncomingFollowRequestsQuery,
  GetOutgoingFollowRequestsQuery,
} from '../schemas/follow.schema';
import type {
  GetFollowersQuery,
  GetFollowingQuery,
} from '../schemas/user.schema';
import type { ServiceResult } from '../types/service.types';

export const followService = {
  async getFollowedUserIds(
    userId: string,
    status: RequestStatus = RequestStatus.ACCEPTED,
  ) {
    const followed = await prisma.follow.findMany({
      where: {
        sourceId: userId,
        status,
      },
      select: { targetId: true },
    });

    return followed.map((f) => f.targetId);
  },

  async createFollowRequest(
    sourceId: string,
    targetId: string,
  ): Promise<ServiceResult<FollowingRecord>> {
    assertNotSelf(sourceId, targetId, 'follow');

    const follow = await prisma.follow.create({
      data: {
        sourceId,
        targetId,
        status: 'PENDING',
      },
      select: followingRecordSelect,
    });

    return { data: follow };
  },

  async getIncomingFollowRequests(
    userId: string,
    query: GetIncomingFollowRequestsQuery,
  ): Promise<ServiceResult<FollowerRecord[]>> {
    const { limit, cursor } = query;

    const result = await prisma.follow.findMany({
      where: {
        targetId: userId,
        status: RequestStatus.PENDING,
      },
      select: followerRecordSelect,
      take: limit + 1,
      skip: cursor ? 1 : 0,
      cursor: cursor
        ? {
            sourceId_targetId: {
              sourceId: cursor,
              targetId: userId,
            },
          }
        : undefined,
      orderBy: [{ createdAt: 'desc' }, { sourceId: 'desc' }],
    });

    const { items, hasMore, nextCursor } = paginate({
      result,
      limit,
      cursorKey: 'sourceId',
    });

    const context = await buildViewerContext({
      viewerId: userId,
      userIds: items.map((follow) => follow.sourceId),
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

  async getOutgoingFollowRequests(
    userId: string,
    query: GetOutgoingFollowRequestsQuery,
  ): Promise<ServiceResult<FollowingRecord[]>> {
    const { limit, cursor } = query;

    const result = await prisma.follow.findMany({
      where: {
        sourceId: userId,
        status: RequestStatus.PENDING,
      },
      select: followingRecordSelect,
      take: limit + 1,
      skip: cursor ? 1 : 0,
      cursor: cursor
        ? {
            sourceId_targetId: {
              sourceId: userId,
              targetId: cursor,
            },
          }
        : undefined,
      orderBy: [{ createdAt: 'desc' }, { targetId: 'desc' }],
    });

    const { items, hasMore, nextCursor } = paginate({
      result,
      limit,
      cursorKey: 'targetId',
    });

    const context = await buildViewerContext({
      viewerId: userId,
      userIds: items.map((follow) => follow.targetId),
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

  async cancelFollowRequest(sourceId: string, targetId: string): Promise<void> {
    await prisma.follow.delete({
      where: {
        sourceId_targetId: {
          sourceId,
          targetId,
        },
        status: RequestStatus.PENDING,
      },
    });
  },

  async acceptFollowRequest(
    sourceId: string,
    targetId: string,
  ): Promise<ServiceResult<FollowerRecord>> {
    const follow = await prisma.follow.update({
      where: {
        sourceId_targetId: {
          sourceId,
          targetId,
        },
        status: RequestStatus.PENDING,
      },
      data: {
        status: RequestStatus.ACCEPTED,
      },
      select: followerRecordSelect,
    });

    return { data: follow };
  },

  async declineFollowRequest(
    sourceId: string,
    targetId: string,
  ): Promise<void> {
    await prisma.follow.delete({
      where: {
        sourceId_targetId: {
          sourceId,
          targetId,
        },
        status: RequestStatus.PENDING,
      },
    });
  },

  async removeFollower(sourceId: string, targetId: string): Promise<void> {
    await prisma.follow.delete({
      where: {
        sourceId_targetId: {
          sourceId,
          targetId,
        },
        status: RequestStatus.ACCEPTED,
      },
    });
  },

  async removeFollow(sourceId: string, targetId: string): Promise<void> {
    await prisma.follow.delete({
      where: {
        sourceId_targetId: {
          sourceId,
          targetId,
        },
        status: RequestStatus.ACCEPTED,
      },
    });
  },

  async getFollowers(
    viewerId: string,
    targetId: string,
    query: GetFollowersQuery,
  ): Promise<ServiceResult<FollowerRecord[]>> {
    const { limit, cursor } = query;

    const result = await prisma.follow.findMany({
      where: {
        targetId,
        status: RequestStatus.ACCEPTED,
      },
      select: followerRecordSelect,
      take: limit + 1,
      skip: cursor ? 1 : 0,
      cursor: cursor
        ? {
            sourceId_targetId: {
              sourceId: cursor,
              targetId,
            },
          }
        : undefined,
      orderBy: [{ createdAt: 'desc' }, { sourceId: 'desc' }],
    });

    const { items, hasMore, nextCursor } = paginate({
      result,
      limit,
      cursorKey: 'sourceId',
    });

    const context = await buildViewerContext({
      viewerId,
      userIds: items.map((follow) => follow.sourceId),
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

  async getFollowing(
    viewerId: string,
    sourceId: string,
    query: GetFollowingQuery,
  ): Promise<ServiceResult<FollowingRecord[]>> {
    const { limit, cursor } = query;

    const result = await prisma.follow.findMany({
      where: {
        sourceId,
        status: RequestStatus.ACCEPTED,
      },
      select: followingRecordSelect,
      take: limit + 1,
      skip: cursor ? 1 : 0,
      cursor: cursor
        ? {
            sourceId_targetId: {
              sourceId,
              targetId: cursor,
            },
          }
        : undefined,
      orderBy: [{ createdAt: 'desc' }, { targetId: 'desc' }],
    });

    const { items, hasMore, nextCursor } = paginate({
      result,
      limit,
      cursorKey: 'targetId',
    });

    const context = await buildViewerContext({
      viewerId,
      userIds: items.map((follow) => follow.targetId),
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
};
