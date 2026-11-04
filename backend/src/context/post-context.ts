import { prisma } from '../lib/prisma';

export interface PostViewerContext {
  isLiked: boolean;
  // isBookmarked: boolean;
}

export async function getPostViewerContextMap(
  viewerId: string | null,
  postIds: string[],
) {
  const contextMap = new Map<string, PostViewerContext>();
  if (!viewerId || postIds.length === 0) return contextMap;

  const uniquePostIds = [...new Set(postIds)];

  // Add more properties here in aray [likes, bookmark]
  const [likes] = await Promise.all([
    prisma.postLike.findMany({
      where: { userId: viewerId, postId: { in: uniquePostIds } },
      select: { postId: true },
    }),
    // prisma.bookmark.findMany({
    //   where: { userId: viewerId, postId: { in: uniquePostIds } },
    //   select: { postId: true },
    // }),
  ]);

  const likedSet = new Set(likes.map((l) => l.postId));
  // const bookmarkedSet = new Set(bookmarks.map((b) => b.postId));

  for (const id of uniquePostIds) {
    contextMap.set(id, {
      isLiked: likedSet.has(id),
      // isBookmarked: bookmarkedSet.has(id),
    });
  }

  return contextMap;
}
