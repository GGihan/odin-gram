import type { PostLikeContext, PostViewerContext } from './context.types';
import { resolvePostLikeContext } from './resolvers/post-like.resolver';

export async function getPostViewerContextMap(
  viewerId: string | null,
  postIds: string[],
) {
  const contextMap = new Map<string, PostViewerContext>();
  if (!viewerId || postIds.length === 0) return contextMap;

  const uniquePostIds = [...new Set(postIds)];

  // Sub-jobs just for the post context
  let postLikeMap = new Map<string, PostLikeContext>();
  // let bookmarkMap = new Map<string, PostBookmarkContext>();

  const subJobs: Promise<void>[] = [];

  // Post like context is always queried
  subJobs.push(
    resolvePostLikeContext(viewerId, uniquePostIds).then((res) => {
      postLikeMap = res;
    }),
  );

  await Promise.all(subJobs);

  for (const id of uniquePostIds) {
    const postLike = postLikeMap.get(id);

    contextMap.set(id, {
      isLiked: postLike?.isLiked ?? false,
      // isBookmarked: bookmarkMap.get(id)?.isBookmarked ?? false,
    });
  }

  return contextMap;
}
