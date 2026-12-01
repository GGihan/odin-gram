import { apiClient, ApiError } from '@/config/api';
import type { PostListResponse } from '@backend/api';
import useSWRInfinite from 'swr/infinite';
import { mergeViewerContext } from './useViewerContext';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

export type PostsSource = { type: 'feed' } | { type: 'user'; userId?: string };

const postsFetcher = (url: string) =>
  apiClient<PostListResponse>(url).then((res) => res);

const POSTS_LIMIT = 10;

export function usePosts(source: PostsSource, enabled = true) {
  const baseUrl =
    source.type === 'feed' ? '/posts/feed' : `/users/${source.userId}/posts`;

  const getKey = (
    pageIndex: number,
    previousPageData: PostListResponse | null,
  ) => {
    if (!enabled) return null;
    if (source.type === 'user' && !source.userId) return null;
    if (previousPageData && !previousPageData.pagination?.hasMore) return null;
    if (pageIndex === 0) return `${baseUrl}?limit=${POSTS_LIMIT}`;

    const nextCursor = previousPageData!.pagination?.nextCursor;
    if (!nextCursor) return null;

    return `${baseUrl}?limit=${POSTS_LIMIT}&cursor=${encodeURIComponent(nextCursor)}`;
  };

  const {
    data: postsPages,
    error: postsError,
    isLoading: isLoadingPosts,
    isValidating: isValidatingPosts,
    size,
    setSize,
    mutate: refetchPosts,
  } = useSWRInfinite(getKey, postsFetcher, {
    revalidateOnFocus: false,
    revalidateFirstPage: false,
    revalidateOnMount: true,
  });

  // Reset page size to 1 on unmount, to prevent stale data
  useEffect(() => {
    return () => {
      void setSize(1);
    };
  }, [setSize]);

  const posts = postsPages ? postsPages.flatMap((page) => page.data) : [];

  const hasMore = Boolean(
    postsPages?.[postsPages.length - 1]?.pagination?.hasMore,
  );

  const isLoadingMore =
    size > 0 &&
    Boolean(postsPages) &&
    typeof postsPages?.[size - 1] === 'undefined';

  const updateCachedLikeCount = (targetPostId: string, nextCount: number) =>
    refetchPosts(
      (currentPages) =>
        currentPages?.map((page) => ({
          ...page,
          data: page.data.map((post) =>
            post.id === targetPostId
              ? {
                  ...post,
                  _count: {
                    ...post._count,
                    likes: nextCount,
                  },
                }
              : post,
          ),
        })),
      { revalidate: false },
    );

  const likePost = async (postId: string, isPostLiked: boolean) => {
    const targetPost = posts?.find((c) => c.id === postId);
    if (!targetPost) return;

    const prevLiked = isPostLiked ?? false;
    const nextLiked = !prevLiked;

    const prevCount = targetPost._count.likes;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    mergeViewerContext({ posts: { [postId]: { isLiked: nextLiked } } });
    void updateCachedLikeCount(postId, nextCount);
    try {
      await apiClient(`/posts/${postId}/likes`, {
        method: nextLiked ? 'POST' : 'DELETE',
      });
    } catch {
      mergeViewerContext({ posts: { [postId]: { isLiked: prevLiked } } });
      void updateCachedLikeCount(postId, prevCount);
    }
  };

  const deletePost = async (postId: string) => {
    try {
      await apiClient(`/posts/${postId}`, { method: 'DELETE' });

      await refetchPosts(
        (currentPages) =>
          currentPages?.map((page) => ({
            ...page,
            data: page.data.filter((post) => post.id !== postId),
          })),
        { revalidate: false },
      );
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
        return;
      }
      toast.error('Could not delete post');
    }
  };

  return {
    posts,
    postsPages,
    postsError,
    isLoadingPosts,
    isValidatingPosts,
    hasMore,
    isLoadingMore,
    loadMore: () => void setSize(size + 1),
    // createPost,
    deletePost,
    likePost,
  };
}
