import type { CommentCardDto } from '@backend/api';
import styles from './CommentCard.module.css';
import Button from '@/components/ui/Button/Button';
import { formatCompactDate, formatFullDate } from '@/utils/formatDate';
import { Edit2Icon, HeartIcon, TrashIcon } from 'lucide-react';
import { useViewerSelector } from '@/hooks/useViewerContext';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';

interface CommentCardProps {
  comment: CommentCardDto;
  postAuthorId: string;
  onLikeComment: (commentId: string, isCommentLiked: boolean) => void;
  onDeleteComment: (commentId: string) => Promise<void>;
  onEditComment: (commentId: string) => void;
}

export default function CommentCard({
  comment,
  postAuthorId,
  onLikeComment,
  onDeleteComment,
  // onEditComment,
}: CommentCardProps) {
  const [isDeletingComment, setIsDeletingComment] = useState(false);
  const { user } = useAuth();
  const isPostAuthor = user?.id === postAuthorId;
  const isCommentAuthor = user?.id === comment.authorId;
  // const canDeleteComment = isPostAuthor || isCommentAuthor;
  // const canEditComment = isCommentAuthor;
  const canDeleteComment = true;
  const canEditComment = true;
  const isCommentLiked = useViewerSelector(
    (state) => state.comments?.[comment.id]?.isLiked ?? false,
  );

  const handleDeleteClick = async () => {
    if (isDeletingComment) return;

    setIsDeletingComment(true);

    try {
      await onDeleteComment(comment.id);
    } finally {
      setIsDeletingComment(false);
    }
  };

  return (
    <li key={comment.id} className={styles.commentItem}>
      <article className={`${styles.card} flex-column`}>
        <header className={`${styles.header} flex-row`}>
          <img
            className={styles.avatar}
            src={comment.author.profile?.avatarUrl}
            alt=""
            width="40"
            height="40"
          />
          <span className={styles.author}>
            {comment.author.profile?.displayName}
          </span>
          <time
            className={styles.timestamp}
            dateTime={comment.createdAt}
            title={formatFullDate(comment.createdAt)}
          >
            -{formatCompactDate(comment.createdAt)}
          </time>
        </header>

        <p className={styles.content}>{comment.content}</p>

        <div className={`${styles.commentControls} flex-row`}>
          <div className={styles.userButtons}>
            <Button
              className={styles.likeButton}
              onClick={() => onLikeComment(comment.id, isCommentLiked)}
              aria-label="Like comment"
              title="Like comment"
            >
              <HeartIcon
                className={
                  isCommentLiked ? styles.likedHeartIcon : styles.heartIcon
                }
                fill={isCommentLiked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span className={styles.likeCount}>{comment._count.likes}</span>
            </Button>
          </div>

          <div className={`${styles.authorControls} flex-row`}>
            {canEditComment && (
              <Button
                className={`${styles.editButton} flex-row`}
                // onClick={onEditComment}
                // disabled={isEditingComment}
                aria-label="Edit comment"
                title="Edit comment"
              >
                <Edit2Icon className={styles.editIcon} aria-hidden="true" />
              </Button>
            )}
            {canDeleteComment && (
              <Button
                className={styles.deleteButton}
                onClick={handleDeleteClick}
                isLoading={isDeletingComment}
                aria-label="Delete comment"
                title="Delete comment"
              >
                <TrashIcon className={styles.trashIcon} aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </article>
    </li>
  );
}
