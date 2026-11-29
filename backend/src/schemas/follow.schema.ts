import type z from 'zod';
import { cursorPaginationSchema, uuidSchema } from './common.schema';

export const getIncomingFollowRequestsSchema = {
  query: cursorPaginationSchema,
};

export type GetIncomingFollowRequestsQuery = z.infer<
  typeof getIncomingFollowRequestsSchema.query
>;

export const getOutgoingFollowRequestsSchema = {
  query: cursorPaginationSchema,
};

export type GetOutgoingFollowRequestsQuery = z.infer<
  typeof getOutgoingFollowRequestsSchema.query
>;

export const cancelFollowRequestSchema = {
  params: uuidSchema('targetId'),
};

export type CancelFollowRequestParams = z.infer<
  typeof cancelFollowRequestSchema.params
>;

export const acceptFollowRequestSchema = {
  params: uuidSchema('sourceId'),
};

export type AcceptFollowRequestParams = z.infer<
  typeof acceptFollowRequestSchema.params
>;

export const declineFollowRequestSchema = {
  params: uuidSchema('sourceId'),
};

export type DeclineFollowRequestParams = z.infer<
  typeof declineFollowRequestSchema.params
>;

export const removeFollowerSchema = {
  params: uuidSchema('sourceId'),
};

export type RemoveFollowerParams = z.infer<typeof removeFollowerSchema.params>;

export const removeFollowSchema = {
  params: uuidSchema('targetId'),
};

export type RemoveFollowParams = z.infer<typeof removeFollowSchema.params>;

export const createFollowRequestSchema = {
  body: uuidSchema('targetId'),
};

export type CreateFollowRequestInput = z.infer<
  typeof createFollowRequestSchema.body
>;
