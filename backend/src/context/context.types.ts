export interface ViewerContext {
  users?: Record<string, UserViewerContext>;
  posts?: Record<string, PostViewerContext>;
  // Future domains add here:
  // comments?: Record<string, CommentViewerContext>;
}

export interface BuildContextInput {
  viewerId: string | null;
  userIds?: string[];
  userOptions?: UserContextOptions;
  postIds?: string[];
  // commentsIds?: string[];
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
