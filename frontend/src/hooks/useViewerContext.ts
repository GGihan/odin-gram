import type { ViewerContextData } from '@backend/api';
import { useSyncExternalStore } from 'react';

type EntityMap = Record<string, Record<string, unknown>>;

let viewerState: ViewerContextData = {};
const listeners = new Set<() => void>();

/**
 * Merges incoming entity flags at the ID level so partial updates
 * (e.g., `{ isLiked: true }`) do not wipe out existing flags (e.g., `{ isBookmarked: true }`).
 */
function mergeEntityMap<T extends EntityMap>(
  current?: T,
  incoming?: T,
): T | undefined {
  if (!incoming) return current;
  if (!current) return { ...incoming };

  const merged: EntityMap = { ...current };

  for (const [id, patch] of Object.entries(incoming)) {
    merged[id] = {
      ...current[id],
      ...patch,
    };
  }

  return merged as T;
}

type ViewerContextPatch = {
  [K in keyof ViewerContextData]?: {
    [id: string]: Partial<NonNullable<ViewerContextData[K]>[string]>;
  };
};

export function mergeViewerContext(incoming?: ViewerContextPatch): void {
  if (!incoming) return;

  viewerState = {
    users: mergeEntityMap(
      viewerState.users as EntityMap | undefined,
      incoming.users as EntityMap | undefined,
    ) as ViewerContextData['users'],
    posts: mergeEntityMap(
      viewerState.posts as EntityMap | undefined,
      incoming.posts as EntityMap | undefined,
    ) as ViewerContextData['posts'],
    comments: mergeEntityMap(
      viewerState.comments as EntityMap | undefined,
      incoming.comments as EntityMap | undefined,
    ) as ViewerContextData['comments'],
  };

  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useViewerSelector<T>(
  selector: (state: ViewerContextData) => T,
): T {
  return useSyncExternalStore(subscribe, () => selector(viewerState));
}
