import { RequestStatus } from '../../../generated/prisma/enums';
import { prisma } from '../../lib/prisma';
import type { UserFollowContext } from '../context.types';

export async function resolveFollowContext(
  viewerId: string,
  targetIds: string[],
) {
  const map = new Map<string, UserFollowContext>();
  if (targetIds.length === 0) return map;

  const records = await prisma.follow.findMany({
    where: {
      OR: [
        { sourceId: viewerId, targetId: { in: targetIds } },
        { targetId: viewerId, sourceId: { in: targetIds } },
      ],
    },
    select: { sourceId: true, targetId: true, status: true },
  });

  const outgoing = new Map<string, RequestStatus>();
  const incoming = new Map<string, RequestStatus>();

  for (const r of records) {
    if (r.sourceId === viewerId) outgoing.set(r.targetId, r.status);
    if (r.targetId === viewerId) incoming.set(r.sourceId, r.status);
  }

  for (const id of targetIds) {
    map.set(id, {
      isSelf: false,
      isFollowing: outgoing.get(id) === RequestStatus.ACCEPTED,
      isFollowedBy: incoming.get(id) === RequestStatus.ACCEPTED,
      hasPendingRequest: outgoing.get(id) === RequestStatus.PENDING,
    });
  }

  return map;
}
