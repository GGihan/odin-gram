import type { RequestHandler } from 'express';
import type {
  GetFollowersParams,
  GetFollowersQuery,
  GetFollowingParams,
  GetFollowingQuery,
  GetUserParams,
  SearchUserQuery,
} from '../schemas/user.schema';
import { userService } from '../services/user.service';
import { followService } from '../services/follow.service';

export const searchUser: RequestHandler = async (req, res) => {
  const query = req.query as unknown as SearchUserQuery;
  const userId = req.user!.id;

  const { data, pagination, context } = await userService.searchUser(
    userId,
    query,
  );

  return res.json({
    success: true,
    data,
    pagination,
    context,
  });
};

export const getUser: RequestHandler = async (req, res) => {
  const viewerId = req.user!.id;
  const { userId: targetUserId } = req.params as GetUserParams;

  const { data, context } = await userService.getUser(targetUserId, viewerId);

  return res.json({
    success: true,
    data,
    context,
  });
};

export const getFollowers: RequestHandler = async (req, res) => {
  const viewerId = req.user!.id;
  const { userId: targetUserId } = req.params as GetFollowersParams;
  const query = req.query as unknown as GetFollowersQuery;

  const { data, pagination, context } = await followService.getFollowers(
    viewerId,
    targetUserId,
    query,
  );

  return res.json({
    success: true,
    data,
    pagination,
    context,
  });
};

export const getFollowing: RequestHandler = async (req, res) => {
  const viewerId = req.user!.id;
  const { userId: targetUserId } = req.params as GetFollowingParams;
  const query = req.query as unknown as GetFollowingQuery;

  const { data, pagination, context } = await followService.getFollowing(
    viewerId,
    targetUserId,
    query,
  );

  return res.json({
    success: true,
    data,
    pagination,
    context,
  });
};
