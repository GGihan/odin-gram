import useSWRInfinite from 'swr/infinite';
import { apiClient, ApiError } from '@/config/api';
import type {
  CommentCardDto,
  CommentCardResponse,
  CommentListResponse,
} from '@backend/api';
import { mergeViewerContext } from '@/hooks/useViewerContext';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

type CommentData = {
  content: string;
};

export type CommentUpdateData = {
  content?: string;
};

const commentsFetcher = (url: string) => apiClient<CommentListResponse>(url);

export function usePostComments(postId: string, enabled = true) {
  const getKey = (
    pageIndex: number,
    previousPageData: CommentListResponse | null,
  ) => {
    if (!enabled) return null;
    if (previousPageData && !previousPageData.pagination?.hasMore) return null;
    if (pageIndex === 0) return `/posts/${postId}/comments`;

    const nextCursor = previousPageData!.pagination?.nextCursor;
    if (!nextCursor) return null;

    return `/posts/${postId}/comments?cursor=${encodeURIComponent(nextCursor)}`;
  };

  const {
    data: commentsPages,
    error: commentsError,
    isLoading: isLoadingComments,
    isValidating: isValidatingComments,
    size,
    setSize,
    mutate: refetchComments,
  } = useSWRInfinite(getKey, commentsFetcher, {
    revalidateOnFocus: false,
    revalidateFirstPage: false,
    revalidateOnMount: true,
  });

  // sets page size to 1 after the component which uses this hook unmounts
  // so renavigating to this component/page starts at minimum again
  useEffect(() => {
    return () => {
      void setSize(1);
    };
  }, [setSize]);

  const comments = commentsPages
    ? commentsPages.flatMap((page) => page.data)
    : [];

  const hasMore = Boolean(
    commentsPages?.[commentsPages.length - 1]?.pagination?.hasMore,
  );

  const isLoadingMore =
    size > 0 &&
    Boolean(commentsPages) &&
    typeof commentsPages?.[size - 1] === 'undefined';

  const createComment = async (data: CommentData) => {
    try {
      await apiClient<CommentCardDto>(`/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify(data),
      });

      await refetchComments();
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not post comment');
      }
      throw error;
    }
  };

  const deleteComment = async (commentId: string) => {
    try {
      await apiClient(`/comments/${commentId}`, { method: 'DELETE' });

      await refetchComments(
        (currentPages) =>
          currentPages?.map((page) => ({
            ...page,
            data: page.data.filter((comment) => comment.id !== commentId),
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
      toast.error('Could not delete comment');
    }
  };

  const updateCachedLikeCount = (targetCommentId: string, nextCount: number) =>
    refetchComments(
      (currentPages) =>
        currentPages?.map((page) => ({
          ...page,
          data: page.data.map((comment) =>
            comment.id === targetCommentId
              ? {
                  ...comment,
                  _count: { ...comment._count, likes: nextCount },
                }
              : comment,
          ),
        })),
      { revalidate: false },
    );

  const likeComment = async (commentId: string, isCommentLiked: boolean) => {
    const targetComment = comments?.find((c) => c.id === commentId);
    if (!targetComment) return;

    const prevLiked = isCommentLiked;
    const nextLiked = !prevLiked;

    const prevCount = targetComment._count.likes;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    mergeViewerContext({ comments: { [commentId]: { isLiked: nextLiked } } });
    void updateCachedLikeCount(commentId, nextCount);
    try {
      await apiClient(`/comments/${commentId}/likes`, {
        method: nextLiked ? 'POST' : 'DELETE',
      });
    } catch {
      mergeViewerContext({ comments: { [commentId]: { isLiked: prevLiked } } });
      void updateCachedLikeCount(commentId, prevCount);
    }
  };

  const updateCachedComment = async (
    commentId: string,
    updatedComment: CommentCardDto,
  ) => {
    await refetchComments(
      (currentPages) =>
        currentPages?.map((page) => ({
          ...page,
          data: page.data.map((comment) =>
            comment.id === commentId
              ? {
                  ...comment,
                  ...updatedComment,
                }
              : comment,
          ),
        })),
      { revalidate: false },
    );
  };

  const editComment = async (
    commentId: string,
    updateData: CommentUpdateData,
  ) => {
    try {
      const updatedComment = await apiClient<CommentCardResponse>(
        `/comments/${commentId}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updateData),
        },
      );

      await updateCachedComment(commentId, updatedComment.data);
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not update comment');
      }
      throw error;
    }
  };

  return {
    comments,
    commentsPages,
    commentsError,
    isLoadingComments,
    isValidatingComments,
    hasMore,
    isLoadingMore,
    loadMore: () => void setSize(size + 1),
    createComment,
    deleteComment,
    likeComment,
    editComment,
  };
}
