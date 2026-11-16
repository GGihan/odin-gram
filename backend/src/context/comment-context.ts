import type { CommentLikeContext, CommentViewerContext } from './context.types';
import { resolveCommentLikeContext } from './resolvers/comment-like.resolver';

export async function getCommentViewerContextMap(
  viewerId: string | null,
  commentIds: string[],
) {
  const contextMap = new Map<string, CommentViewerContext>();
  if (!viewerId || commentIds.length === 0) return contextMap;

  const uniqueCommentIds = [...new Set(commentIds)];

  // Sub-jobs just for the comment context
  let commentLikeMap = new Map<string, CommentLikeContext>();

  const subJobs: Promise<void>[] = [];

  // Comment like context is always queried
  subJobs.push(
    resolveCommentLikeContext(viewerId, uniqueCommentIds).then((res) => {
      commentLikeMap = res;
    }),
  );

  await Promise.all(subJobs);

  for (const id of uniqueCommentIds) {
    const commentLike = commentLikeMap.get(id);

    contextMap.set(id, {
      isLiked: commentLike?.isLiked ?? false,
    });
  }

  return contextMap;
}
