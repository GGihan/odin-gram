import styles from './PostComments.module.css';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import CommentCard from '@/components/cards/CommentCard/CommentCard';
import Button from '@/components/ui/Button/Button';
import { usePostComments } from '@/hooks/usePostComments';

interface PostCommentsProps {
  postId: string;
  postAuthorId: string;
}

export default function PostComments({
  postId,
  postAuthorId,
}: PostCommentsProps) {
  const {
    comments,
    commentsPages,
    commentsError,
    isLoadingComments,
    hasMore,
    isLoadingMore,
    loadMore,
    likeComment,
    deleteComment,
    editComment,
  } = usePostComments(postId);

  if (commentsError) return <div>{'Failed to load comments'}</div>;

  if (isLoadingComments || !commentsPages) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="3rem" />
      </div>
    );
  }

  if (comments.length === 0) {
    return <div className="empty-state">No comments yet...</div>;
  }

  return (
    <>
      <ul className={`${styles.commentList} flex-column`}>
        {comments.map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            postAuthorId={postAuthorId}
            onLikeComment={likeComment}
            onDeleteComment={deleteComment}
            onEditComment={editComment}
          />
        ))}
      </ul>

      {hasMore && (
        <Button
          className={styles.loadMoreButton}
          isLoading={isLoadingMore}
          onClick={loadMore}
        >
          Load more
        </Button>
      )}
    </>
  );
}
