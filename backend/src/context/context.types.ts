import type { UserViewerContext } from './user-context';

export interface ViewerContext {
  users?: Record<string, UserViewerContext>;
  // posts?: Record<string, PostViewerContext>;
  // Future domains add here:
  // comments?: Record<string, CommentViewerContext>;
}

export interface BuildContextInput {
  viewerId: string | null;
  userIds?: string[];
  // postIds?: string[];
  // commentsIds?: string[];
}
