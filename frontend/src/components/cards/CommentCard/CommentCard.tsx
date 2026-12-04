import type { CommentCardDto } from '@backend/api';
import styles from './CommentCard.module.css';
import Button from '@/components/ui/Button/Button';
import { formatCompactDate, formatFullDate } from '@/utils/formatDate';
import { Edit2Icon, HeartIcon, TrashIcon } from 'lucide-react';
import { useViewerSelector } from '@/hooks/useViewerContext';
import { useAuth } from '@/hooks/useAuth';
import { useState, type KeyboardEvent } from 'react';
import type { CommentUpdateData } from '@/hooks/usePostComments';
import TextareaAutosize from 'react-textarea-autosize';
import { Link } from 'react-router';

interface CommentCardProps {
  comment: CommentCardDto;
  postAuthorId: string;
  onLikeComment: (commentId: string, isCommentLiked: boolean) => void;
  onDeleteComment: (commentId: string) => Promise<void>;
  onEditComment: (
    commentId: string,
    updateData: CommentUpdateData,
  ) => Promise<void>;
}

export default function CommentCard({
  comment,
  postAuthorId,
  onLikeComment,
  onDeleteComment,
  onEditComment,
}: CommentCardProps) {
  const [isDeletingComment, setIsDeletingComment] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [isSaving, setIsSaving] = useState(false);

  const { user } = useAuth();
  const isPostAuthor = user?.id === postAuthorId;
  const isCommentAuthor = user?.id === comment.authorId;
  const canDeleteComment = isPostAuthor || isCommentAuthor;
  const canEditComment = isCommentAuthor;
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

  const startEditing = () => {
    setEditContent(comment.content);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setEditContent(comment.content);
    setIsEditing(false);
  };

  const handleSave = async () => {
    const trimmed = editContent.trim();
    if (!trimmed || isSaving) return;

    if (trimmed === comment.content) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await onEditComment(comment.id, { content: trimmed });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditing();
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
          <Link className={styles.author} to={`/users/${comment.author.id}`}>
            {comment.author.profile?.displayName}
          </Link>
          <time
            className={styles.timestamp}
            dateTime={comment.createdAt}
            title={formatFullDate(comment.createdAt)}
          >
            -{formatCompactDate(comment.createdAt)}
          </time>
        </header>

        {!isEditing ? (
          <p className={styles.content}>{comment.content}</p>
        ) : (
          <div className={`${styles.editWrapper} flex-column`}>
            <TextareaAutosize
              className={styles.editInput}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={handleEditKeyDown}
              onFocus={(e) => {
                const len = e.currentTarget.value.length;
                e.currentTarget.setSelectionRange(len, len);
              }}
              minRows={1}
              maxRows={6}
              disabled={isSaving}
              autoFocus
            />

            <div className={`${styles.editActions} flex-row`}>
              <Button
                className={styles.cancelButton}
                onClick={cancelEditing}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                className={styles.saveButton}
                onClick={() => void handleSave()}
                isLoading={isSaving}
                disabled={
                  isSaving ||
                  !editContent.trim() ||
                  editContent.trim() === comment.content
                }
              >
                Save
              </Button>
            </div>
          </div>
        )}

        {!isEditing && (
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
                  onClick={startEditing}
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
        )}
      </article>
    </li>
  );
}
