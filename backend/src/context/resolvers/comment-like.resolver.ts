import { prisma } from '../../lib/prisma';
import type { CommentLikeContext } from '../context.types';

export async function resolveCommentLikeContext(
  viewerId: string,
  targetIds: string[],
) {
  const map = new Map<string, CommentLikeContext>();

  for (const id of targetIds) {
    map.set(id, { isLiked: false });
  }

  if (targetIds.length === 0) {
    return map;
  }

  const likedRecords = await prisma.commentLike.findMany({
    where: {
      userId: viewerId,
      commentId: { in: targetIds },
    },
    select: {
      commentId: true,
    },
  });

  for (const record of likedRecords) {
    map.set(record.commentId, { isLiked: true });
  }

  return map;
}
