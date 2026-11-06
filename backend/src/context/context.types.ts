export interface ViewerContext {
  users?: Record<string, UserViewerContext>;
  // posts?: Record<string, PostViewerContext>;
  // Future domains add here:
  // comments?: Record<string, CommentViewerContext>;
}

export interface BuildContextInput {
  viewerId: string | null;
  userIds?: string[];
  userOptions?: UserContextOptions;
  // postIds?: string[];
  // commentsIds?: string[];
}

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

export type UserViewerContext = UserFollowContext & UserBlockContext;

export interface UserContextOptions {
  includeBlocks?: boolean;
}
