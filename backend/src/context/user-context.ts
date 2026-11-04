import { RequestStatus } from '../../generated/prisma/enums';
import { prisma } from '../lib/prisma';

export interface UserViewerContext {
  isSelf: boolean;
  isFollowing: boolean;
  isFollowedBy: boolean;
  hasPendingRequest: boolean;
}

export async function getUserViewerContextMap(
  viewerId: string | null,
  targetUserIds: string[],
) {
  const contextMap = new Map<string, UserViewerContext>();
  if (!viewerId || targetUserIds.length === 0) return contextMap;

  const targets = [...new Set(targetUserIds.filter((id) => id !== viewerId))];

  const records =
    targets.length > 0
      ? await prisma.follow.findMany({
          where: {
            OR: [
              { sourceId: viewerId, targetId: { in: targets } },
              { targetId: viewerId, sourceId: { in: targets } },
            ],
          },
          select: { sourceId: true, targetId: true, status: true },
        })
      : [];

  const outgoing = new Map<string, RequestStatus>();
  const incoming = new Map<string, RequestStatus>();

  for (const r of records) {
    if (r.sourceId === viewerId) outgoing.set(r.targetId, r.status);
    if (r.targetId === viewerId) incoming.set(r.sourceId, r.status);
  }

  for (const id of targetUserIds) {
    const isSelf = id === viewerId;
    contextMap.set(id, {
      isSelf,
      isFollowing: !isSelf && outgoing.get(id) === RequestStatus.ACCEPTED,
      isFollowedBy: !isSelf && incoming.get(id) === RequestStatus.ACCEPTED,
      hasPendingRequest: !isSelf && outgoing.get(id) === RequestStatus.PENDING,
    });
  }

  return contextMap;
}
