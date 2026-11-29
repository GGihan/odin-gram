import { apiClient, ApiError } from '@/config/api';
import {
  type ApiResponse,
  type FollowerRecordDto,
  type FollowerRecordResponse,
  type FollowingRecordDto,
} from '@backend/api';
import toast from 'react-hot-toast';
import useSWRInfinite from 'swr/infinite';
import { mergeViewerContext } from './useViewerContext';
import { mutate } from 'swr';

const FOLLOW_LIMIT = 10;

function useFollows<TItem>(baseUrl: string | null, enabled: boolean) {
  const getKey = (
    pageIndex: number,
    previousPageData: ApiResponse<TItem[]> | null,
  ) => {
    if (!enabled || !baseUrl) return null;

    if (pageIndex === 0) {
      return `${baseUrl}?limit=${FOLLOW_LIMIT}`;
    }

    if (!previousPageData?.pagination?.hasMore) return null;

    const nextCursor = previousPageData.pagination.nextCursor;
    if (!nextCursor) return null;

    return `${baseUrl}?limit=${FOLLOW_LIMIT}&cursor=${encodeURIComponent(nextCursor)}`;
  };

  const {
    data: followsPages,
    error: followsError,
    isLoading: isLoadingFollows,
    isValidating: isValidatingFollows,
    size,
    setSize,
  } = useSWRInfinite(
    getKey,
    (url: string) => apiClient<ApiResponse<TItem[]>>(url),
    {
      revalidateOnFocus: false,
      revalidateFirstPage: false,
    },
  );

  const follows = followsPages
    ? followsPages.flatMap((follow) => follow.data)
    : [];

  const hasMore = Boolean(
    followsPages?.[followsPages.length - 1]?.pagination?.hasMore,
  );

  const isLoadingMore =
    size > 0 &&
    Boolean(followsPages) &&
    typeof followsPages?.[size - 1] === 'undefined';

  return {
    follows,
    followsPages,
    followsError,
    isLoadingFollows,
    isValidatingFollows,
    hasMore,
    isLoadingMore,
    loadMore: () => void setSize(size + 1),
  };
}

export function useFollowers(userId: string | undefined, enabled = true) {
  const baseUrl = userId ? `/users/${userId}/followers` : null;
  const query = useFollows<FollowerRecordDto>(baseUrl, enabled);

  const revalidateFollowers = () =>
    mutate(
      (key) =>
        typeof key === 'string' && key.includes(`/users/${userId}/followers`),
    );

  const removeFollower = async (sourceId: string) => {
    mergeViewerContext({
      users: { [sourceId]: { isFollowedBy: false } },
    });

    try {
      await apiClient(`/follows/followers/${sourceId}`, {
        method: 'DELETE',
      });

      await revalidateFollowers();
    } catch (error: unknown) {
      mergeViewerContext({
        users: { [sourceId]: { isFollowedBy: true } },
      });

      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not remove follower');
      }
      throw error;
    }
  };

  return {
    ...query,
    removeFollower,
  };
}

export function useFollowing(userId: string | undefined, enabled = true) {
  const baseUrl = userId ? `/users/${userId}/following` : null;
  const query = useFollows<FollowingRecordDto>(baseUrl, enabled);

  const revalidateFollowing = () =>
    mutate(
      (key) =>
        typeof key === 'string' && key.includes(`/users/${userId}/following`),
    );

  const removeFollow = async (targetId: string) => {
    mergeViewerContext({
      users: { [targetId]: { isFollowing: false } },
    });

    try {
      await apiClient(`/follows/${targetId}`, {
        method: 'DELETE',
      });

      await revalidateFollowing();
    } catch (error: unknown) {
      mergeViewerContext({
        users: { [targetId]: { isFollowing: true } },
      });

      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not remove follow');
      }
      throw error;
    }
  };

  return {
    ...query,
    removeFollow,
  };
}

export function useFollowIncomingRequests(enabled = true) {
  const query = useFollows<FollowerRecordDto>(
    '/follows/requests/incoming',
    enabled,
  );

  const revalidateIncoming = () =>
    mutate(
      (key) =>
        typeof key === 'string' && key.includes('/follows/requests/incoming'),
    );

  const acceptRequest = async (sourceId: string) => {
    mergeViewerContext({
      users: { [sourceId]: { isFollowedBy: true } },
    });

    try {
      await apiClient<FollowerRecordResponse>(
        `/follows/requests/${sourceId}/accepts`,
        {
          method: 'POST',
        },
      );

      await revalidateIncoming();
    } catch (error: unknown) {
      mergeViewerContext({
        users: { [sourceId]: { isFollowedBy: false } },
      });

      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not accept request');
      }
      throw error;
    }
  };

  const declineRequest = async (sourceId: string) => {
    try {
      await apiClient(`/follows/requests/${sourceId}/decline`, {
        method: 'DELETE',
      });

      await revalidateIncoming();
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not decline request');
      }
      throw error;
    }
  };

  return {
    ...query,
    acceptRequest,
    declineRequest,
  };
}

export function useFollowOutgoingRequests(enabled = true) {
  const query = useFollows<FollowingRecordDto>(
    '/follows/requests/outgoing',
    enabled,
  );

  const revalidateOutgoing = () =>
    mutate(
      (key) =>
        typeof key === 'string' && key.includes('/follows/requests/outgoing'),
    );

  const createRequest = async (targetId: string) => {
    mergeViewerContext({
      users: { [targetId]: { hasPendingRequest: true } },
    });

    try {
      await apiClient<FollowingRecordDto>(`/follows/requests`, {
        method: 'POST',
        body: JSON.stringify({ targetId }),
      });

      await revalidateOutgoing();
    } catch (error: unknown) {
      mergeViewerContext({
        users: { [targetId]: { hasPendingRequest: false } },
      });

      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not send request');
      }
      throw error;
    }
  };

  const cancelRequest = async (targetId: string) => {
    mergeViewerContext({
      users: { [targetId]: { hasPendingRequest: false } },
    });

    try {
      await apiClient(`/follows/requests/${targetId}`, {
        method: 'DELETE',
      });

      await revalidateOutgoing();
    } catch (error: unknown) {
      mergeViewerContext({
        users: { [targetId]: { hasPendingRequest: true } },
      });

      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not cancel request');
      }
      throw error;
    }
  };

  return {
    ...query,
    createRequest,
    cancelRequest,
  };
}
