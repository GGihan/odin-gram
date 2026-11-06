import { getCommentViewerContextMap } from './comment-context';
import type { BuildContextInput, ViewerContext } from './context.types';
import { getPostViewerContextMap } from './post-context';
import { getUserViewerContextMap } from './user-context';

export async function buildViewerContext({
  viewerId,
  userIds,
  userOptions,
  postIds,
  commentIds,
}: BuildContextInput): Promise<ViewerContext> {
  const context: ViewerContext = {};

  // If unauthenticated or no IDs were supplied at all, return immediately
  if (!viewerId) return context;

  // Track async jobs dynamically
  const jobs: Promise<void>[] = [];

  if (userIds && userIds.length > 0) {
    jobs.push(
      getUserViewerContextMap(viewerId, userIds, userOptions).then((map) => {
        context.users = Object.fromEntries(map);
      }),
    );
  }

  if (postIds && postIds.length > 0) {
    jobs.push(
      getPostViewerContextMap(viewerId, postIds).then((map) => {
        context.posts = Object.fromEntries(map);
      }),
    );
  }

  if (commentIds && commentIds.length > 0) {
    jobs.push(
      getCommentViewerContextMap(viewerId, commentIds).then((map) => {
        context.comments = Object.fromEntries(map);
      }),
    );
  }

  // Future resolvers plug in here with a simple `if (commentIds?.length)` check

  if (jobs.length > 0) {
    await Promise.all(jobs);
  }

  return context;
}
