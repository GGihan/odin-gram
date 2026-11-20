import useSWRInfinite from 'swr/infinite';
import styles from './PostComments.module.css';
import { apiClient, ApiError } from '@/config/api';
import type { CommentListResponse } from '@backend/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import CommentCard from '@/components/cards/CommentCard/CommentCard';
import { mergeViewerContext } from '@/hooks/useViewerContext';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button/Button';

interface PostCommentsProps {
  postId: string;
  postAuthorId: string;
}

const commentsFetcher = (url: string) => apiClient<CommentListResponse>(url);

export default function PostComments({
  postId,
  postAuthorId,
}: PostCommentsProps) {
  const getKey = (
    pageIndex: number,
    previousPageData: CommentListResponse | null,
  ) => {
    // Reached the end — backend explicitly told us there are no more pages
    if (previousPageData && !previousPageData.pagination?.hasMore) return null;

    // First page
    if (pageIndex === 0) return `/posts/${postId}/comments`;

    // Subsequent pages: pass the cursor returned by the previous page
    const nextCursor = previousPageData!.pagination?.nextCursor;
    if (!nextCursor) return null;

    return `/posts/${postId}/comments?cursor=${encodeURIComponent(nextCursor)}`;
  };

  const {
    data: commentsPages,
    error: commentsError,
    isLoading: isLoadingComments,
    size,
    setSize,
    mutate: refetchComments,
  } = useSWRInfinite(getKey, commentsFetcher, {
    revalidateOnFocus: false,
    revalidateFirstPage: false,
  });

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

  const handleLikeComment = async (
    commentId: string,
    isCommentLiked: boolean,
  ) => {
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

  const handleDeleteComment = async (commentId: string) => {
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

  if (commentsError) return <div>{'Failed to load comments'}</div>;

  if (isLoadingComments || !commentsPages) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="3rem" />
      </div>
    );
  }

  return (
    <>
      <ul className={`${styles.commentList} flex-column`}>
        {comments.map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            postAuthorId={postAuthorId}
            onLikeComment={handleLikeComment}
            onDeleteComment={handleDeleteComment}
          />
        ))}
      </ul>

      {hasMore && (
        <Button
          className={styles.loadMoreButton}
          isLoading={isLoadingMore}
          onClick={() => setSize(size + 1)}
        >
          Load more
        </Button>
      )}
    </>
  );
}
