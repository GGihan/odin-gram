import useSWR from 'swr';
import styles from './PostComments.module.css';
import { apiClient, ApiError } from '@/config/api';
import type { CommentCardDto, CommentListResponse } from '@backend/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import CommentCard from '@/components/cards/CommentCard/CommentCard';
import { mergeViewerContext } from '@/hooks/useViewerContext';
import toast from 'react-hot-toast';

interface PostCommentsProps {
  postId: string;
  postAuthorId: string;
}

const commentsFetcher = (url: string) =>
  apiClient<CommentListResponse>(url).then((res) => res.data);

export default function PostComments({
  postId,
  postAuthorId,
}: PostCommentsProps) {
  const {
    data: comments,
    error: commentsError,
    isLoading: isLoadingComments,
    mutate: refetchComments,
  } = useSWR(`/posts/${postId}/comments`, commentsFetcher, {
    revalidateOnFocus: false,
  });

  const updateCachedLikeCount = (targetCommentId: string, nextCount: number) =>
    refetchComments<CommentCardDto[]>(
      (currentComments) =>
        currentComments?.map((comment) =>
          comment.id === targetCommentId
            ? {
                ...comment,
                _count: {
                  ...comment._count,
                  likes: nextCount,
                },
              }
            : comment,
        ),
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
      await apiClient(`/comments/${commentId}`, {
        method: 'DELETE',
      });

      await refetchComments<CommentCardDto[]>(
        (currentComments) =>
          currentComments?.filter((comment) => comment.id !== commentId),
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

  if (isLoadingComments || !comments) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="3rem" />
      </div>
    );
  }

  return (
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
  );
}
