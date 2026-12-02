import { apiClient } from '@/config/api';
import type { UserListResponse } from '@backend/api';
import { useEffect } from 'react';
import useSWRInfinite from 'swr/infinite';

interface UserQuery {
  search: string;
}

const usersFetcher = (url: string) =>
  apiClient<UserListResponse>(url).then((res) => res);

const USERS_LIMIT = 10;

export function useUsers(query: UserQuery, enabled = true) {
  const getKey = (
    pageIndex: number,
    previousPageData: UserListResponse | null,
  ) => {
    if (!enabled) return null;
    if (previousPageData && !previousPageData.pagination?.hasMore) return null;

    const params = new URLSearchParams({
      search: query.search,
      limit: String(USERS_LIMIT),
    });

    if (pageIndex > 0) {
      const nextCursor = previousPageData?.pagination?.nextCursor;
      if (!nextCursor) return null;
      params.set('cursor', nextCursor);
    }

    return `/users?${params.toString()}`;
  };

  const {
    data: usersPages,
    error: usersError,
    isLoading: isLoadingUsers,
    isValidating: isValidatingUsers,
    size,
    setSize,
    mutate: refetchUsers,
  } = useSWRInfinite(getKey, usersFetcher, {
    revalidateOnFocus: false,
    revalidateFirstPage: false,
    keepPreviousData: true,
  });

  const users = usersPages ? usersPages.flatMap((page) => page.data) : [];

  const hasMore = Boolean(
    usersPages?.[usersPages.length - 1]?.pagination?.hasMore,
  );

  const isLoadingMore =
    size > 0 &&
    Boolean(usersPages) &&
    typeof usersPages?.[size - 1] === 'undefined';

  return {
    users,
    usersPages,
    usersError,
    isLoadingUsers,
    isValidatingUsers,
    hasMore,
    isLoadingMore,
    loadMore: () => void setSize(size + 1),
  };
}
