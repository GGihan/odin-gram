export interface ViewerContext {
  users?: Record<string, UserViewerContext>;
  posts?: Record<string, PostViewerContext>;
  comments?: Record<string, CommentViewerContext>;
  // Future domains add here:
}

export interface BuildContextInput {
  viewerId: string | null;
  userIds?: string[];
  userOptions?: UserContextOptions;
  postIds?: string[];
  commentIds?: string[];
}

// User Context

export interface UserFollowContext {
  isSelf: boolean;
  isFollowing: boolean;
  isFollowedBy: boolean;
  hasPendingRequest: boolean;
}

export interface UserBlockContext {
  isBlocked?: boolean;
  isBlockedBy?: boolean;
}

export interface UserContextOptions {
  includeBlocks?: boolean;
}

// combined user context
export type UserViewerContext = UserFollowContext & UserBlockContext;

// Post Context

export interface PostLikeContext {
  isLiked: boolean;
}

// combined post context
export type PostViewerContext = PostLikeContext;

// Comment Context

export interface CommentLikeContext {
  isLiked: boolean;
}

// combined comment context
export type CommentViewerContext = CommentLikeContext;
