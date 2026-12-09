import type {
  AcceptFollowRequestParams,
  CancelFollowRequestParams,
  CreateFollowRequestInput,
  DeclineFollowRequestParams,
  GetIncomingFollowRequestsQuery,
  GetOutgoingFollowRequestsQuery,
  RemoveFollowerParams,
  RemoveFollowParams,
} from '../schemas/follow.schema';
import { followService } from '../services/follow.service';
import type { RequestHandler } from 'express';
import { followEmitter } from '../sockets/emitters/follow.emitter';

export const createFollowRequest: RequestHandler = async (req, res) => {
  const user = req.user!;
  const { targetId } = req.body as CreateFollowRequestInput;

  const { data } = await followService.createFollowRequest(user.id, targetId);

  followEmitter.requestCreated(targetId, { source: user });

  return res.status(201).json({
    success: true,
    data,
  });
};

export const getIncomingFollowRequests: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const query = req.query as unknown as GetIncomingFollowRequestsQuery;

  const { data, pagination, context } =
    await followService.getIncomingFollowRequests(userId, query);

  return res.json({
    success: true,
    data,
    pagination,
    context,
  });
};

export const getOutgoingFollowRequests: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const query = req.query as unknown as GetOutgoingFollowRequestsQuery;

  const { data, pagination, context } =
    await followService.getOutgoingFollowRequests(userId, query);

  return res.json({
    success: true,
    data,
    pagination,
    context,
  });
};

export const cancelFollowRequest: RequestHandler = async (req, res) => {
  const user = req.user!;
  const { targetId } = req.params as CancelFollowRequestParams;

  await followService.cancelFollowRequest(user.id, targetId);

  followEmitter.requestCanceled(targetId, { source: user });

  return res.json({
    success: true,
    message: 'Follow request canceled successfully',
  });
};

export const acceptFollowRequest: RequestHandler = async (req, res) => {
  const user = req.user!;
  const { sourceId } = req.params as AcceptFollowRequestParams;

  const { data } = await followService.acceptFollowRequest(sourceId, user.id);

  followEmitter.requestAccepted(sourceId, { source: user });

  return res.json({
    success: true,
    data,
  });
};

export const declineFollowRequest: RequestHandler = async (req, res) => {
  const user = req.user!;
  const { sourceId } = req.params as DeclineFollowRequestParams;

  await followService.declineFollowRequest(sourceId, user.id);

  followEmitter.requestDeclined(sourceId, { source: user });

  return res.json({
    success: true,
    message: 'Follow request declined successfully',
  });
};

export const removeFollower: RequestHandler = async (req, res) => {
  const user = req.user!;
  const { sourceId } = req.params as RemoveFollowerParams;

  await followService.removeFollower(sourceId, user.id);

  return res.json({
    success: true,
    message: 'Follower removed successfully',
  });
};

export const removeFollow: RequestHandler = async (req, res) => {
  const user = req.user!;
  const { targetId } = req.params as RemoveFollowParams;

  await followService.removeFollow(user.id, targetId);

  return res.json({
    success: true,
    message: 'Follow removed successfully',
  });
};
