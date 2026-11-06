import { prisma } from '../../lib/prisma';
import type { PostLikeContext } from '../context.types';

export async function resolvePostLikeContext(
  viewerId: string,
  targetIds: string[],
) {
  const map = new Map<string, PostLikeContext>();

  for (const id of targetIds) {
    map.set(id, { isLiked: false });
  }

  if (targetIds.length === 0) {
    return map;
  }

  const likedRecords = await prisma.postLike.findMany({
    where: {
      userId: viewerId,
      postId: { in: targetIds },
    },
    select: {
      postId: true,
    },
  });

  for (const record of likedRecords) {
    map.set(record.postId, { isLiked: true });
  }

  return map;
}
