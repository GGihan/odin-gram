import type { ViewerContext } from '../context/context.types';
import type { Attachment } from '../projections/attachment.projections';
import type { CommentCard } from '../projections/comment.projections';
import type {
  FollowerRecord,
  FollowingRecord,
} from '../projections/follow.projection';
import type { PostCard } from '../projections/post.projections';
import type { ProfileBase } from '../projections/profile.projections';
import type {
  UserPageData,
  UserSummary,
} from '../projections/user.projections';

// Automatically turns Date -> string recursively across arrays & nested objects
type Prettify<T> = {
  [K in keyof T]: T[K] extends Date
    ? string
    : T[K] extends (infer U)[]
      ? Prettify<U>[]
      : T[K] extends object
        ? Prettify<T[K]>
        : T[K];
} & {};

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: {
    hasMore: boolean;
    nextCursor: string | null;
  };
  context?: ViewerContext;
}

export type ViewerContextData = ViewerContext;

// Health Data
export interface HealthCheckData {
  status: 'ok';
  timestamp: string;
  uptime: number;
}

// Single Data
export type UserPageDataDto = Prettify<UserPageData>;
export type UserSummaryDto = Prettify<UserSummary>;
export type ProfileBaseDto = Prettify<ProfileBase>;
export type PostCardDto = Prettify<PostCard>;
export type CommentCardDto = Prettify<CommentCard>;
export type FollowerRecordDto = Prettify<FollowerRecord>;
export type FollowingRecordDto = Prettify<FollowingRecord>;
export type AttachmentDto = Prettify<Attachment>;

// Single Data Responses
export type UserPageDataResponse = ApiResponse<UserPageDataDto>;
export type UserSummaryResponse = ApiResponse<UserSummaryDto>;
export type ProfileBaseResponse = ApiResponse<ProfileBaseDto>;
export type PostCardResponse = ApiResponse<PostCardDto>;
export type CommentCardResponse = ApiResponse<CommentCardDto>;
export type FollowerRecordResponse = ApiResponse<FollowerRecordDto>;
export type FollowingRecordResponse = ApiResponse<FollowingRecordDto>;

// Array Data Responses
export type UserListResponse = ApiResponse<UserSummaryDto[]>;
export type PostListResponse = ApiResponse<PostCardDto[]>;
export type CommentListResponse = ApiResponse<CommentCardDto[]>;
export type FollowerListResponse = ApiResponse<FollowerRecordDto[]>;
export type FollowingListResponse = ApiResponse<FollowingRecordDto[]>;
export type AttachmentListResponse = ApiResponse<AttachmentDto[]>;
