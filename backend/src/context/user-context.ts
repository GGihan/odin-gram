import type {
  UserBlockContext,
  UserContextOptions,
  UserFollowContext,
  UserViewerContext,
} from './context.types';
import { resolveFollowContext } from './resolvers/follow.resolver';

export async function getUserViewerContextMap(
  viewerId: string | null,
  targetUserIds: string[],
  options?: UserContextOptions,
) {
  const contextMap = new Map<string, UserViewerContext>();
  if (!viewerId || targetUserIds.length === 0) return contextMap;

  const uniqueIds = [...new Set(targetUserIds)];
  const nonSelfTargets = uniqueIds.filter((id) => id !== viewerId);

  // Sub-jobs just for the user context
  let followMap = new Map<string, UserFollowContext>();
  // let blockMap = new Map<string, UserBlockContext>();

  const subJobs: Promise<void>[] = [];

  // Follow context is always queried
  subJobs.push(
    resolveFollowContext(viewerId, nonSelfTargets).then((res) => {
      followMap = res;
    }),
  );

  // Block context is queried conditionally
  // if (options?.includeBlocks) {
  //   subJobs.push(
  //     resolveBlockContext(viewerId, nonSelfTargets).then((res) => {
  //       blockMap = res;
  //     }),
  //   );
  // }

  await Promise.all(subJobs);

  // Combine modular pieces into the total UserViewerContext
  for (const id of uniqueIds) {
    const isSelf = id === viewerId;

    if (isSelf) {
      contextMap.set(id, {
        isSelf: true,
        isFollowing: false,
        isFollowedBy: false,
        hasPendingRequest: false,
        // ...(options?.includeBlocks && { isBlocked: false, isBlockedBy: false }),
      });
      continue;
    }

    const follow = followMap.get(id);
    // const block = blockMap.get(id);

    contextMap.set(id, {
      isSelf: false,
      isFollowing: follow?.isFollowing ?? false,
      isFollowedBy: follow?.isFollowedBy ?? false,
      hasPendingRequest: follow?.hasPendingRequest ?? false,
      // ...(options?.includeBlocks && {
      //   isBlocked: block?.isBlocked ?? false,
      //   isBlockedBy: block?.isBlockedBy ?? false,
      // }),
    });
  }

  return contextMap;
}
