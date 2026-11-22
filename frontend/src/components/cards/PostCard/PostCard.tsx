import type { PostCardDto } from '@backend/api';
import styles from './PostCard.module.css';
import { formatCompactDate, formatFullDate } from '@/utils/formatDate';
import { useState } from 'react';
import Button from '@/components/ui/Button/Button';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router';
import { useViewerSelector } from '@/hooks/useViewerContext';
import { apiClient, ApiError } from '@/config/api';
import { mutate } from 'swr';
import toast from 'react-hot-toast';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EditIcon,
  HeartIcon,
  MessageSquareTextIcon,
  TrashIcon,
} from 'lucide-react';
import Modal from '@/components/ui/Modal/Modal';
import PostComments from '@/components/modals/PostComments/PostComments';
import { CommentInput } from '@/components/ui/CommentInput/CommentInput';
import { usePostComments } from '@/hooks/usePostComments';

interface PostCardProps {
  post: PostCardDto;
  onLikePost: (postId: string, isPostLiked: boolean) => void;
  onDeletePost: (postId: string) => Promise<void>;
}

export default function PostCard({
  post,
  onLikePost,
  onDeletePost,
}: PostCardProps) {
  const [isDeletingPost, setIsDeletingPost] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const { createComment } = usePostComments(post.id, isCommentsOpen);

  const attachments = post.attachments ?? [];
  const hasAttachments = attachments.length > 0;
  const hasMultipleAttachments = attachments.length > 1;
  const [activeAttachmentIndex, setActiveAttachmentIndex] = useState(0);
  const hasPrev = activeAttachmentIndex > 0;
  const hasNext = activeAttachmentIndex < attachments.length - 1;
  const currentAttachment = attachments[activeAttachmentIndex];

  const { user } = useAuth();
  // const isPostAuthor = user?.id === post.authorId;
  const isPostAuthor = true;
  const isPostLiked = useViewerSelector(
    (state) => state.posts?.[post.id]?.isLiked ?? false,
  );

  const postAuthorId = post.author.id;

  const handleDeleteClick = async () => {
    if (isDeletingPost) return;

    setIsDeletingPost(true);

    try {
      await onDeletePost(post.id);
    } finally {
      setIsDeletingPost(false);
    }
  };

  return (
    <article className={`${styles.card} flex-column`}>
      <div className={`${styles.authorMeta} flex-row`}>
        <img
          className={styles.avatar}
          src={post.author.profile?.avatarUrl}
          alt=""
          width="40"
          height="40"
        />
        <span className={styles.author}>
          {post.author.profile?.displayName}
        </span>
        <time
          className={styles.timestamp}
          dateTime={post.createdAt}
          title={formatFullDate(post.createdAt)}
        >
          {formatCompactDate(post.createdAt)}
        </time>
      </div>

      <h2 className={styles.title}>{post.title}</h2>

      {hasAttachments && (
        <div className={styles.attachmentContainer}>
          <img
            className={styles.attachment}
            src={currentAttachment.url}
            alt=""
          />
          {hasMultipleAttachments && (
            <div className={styles.attachmentControls}>
              {hasPrev && (
                <Button
                  className={styles.prevButton}
                  onClick={() => setActiveAttachmentIndex((i) => i - 1)}
                  aria-label="Previous attachment"
                  title="Previous attachment"
                >
                  <ChevronLeftIcon
                    className={styles.chevronIcon}
                    size={32}
                    aria-hidden="true"
                  />
                </Button>
              )}
              {hasNext && (
                <Button
                  className={styles.nextButton}
                  onClick={() => setActiveAttachmentIndex((i) => i + 1)}
                  aria-label="Next attachment"
                  title="Next attachment"
                >
                  <ChevronRightIcon
                    className={styles.chevronIcon}
                    size={32}
                    aria-hidden="true"
                  />
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      <p className={styles.content}>{post.content}</p>

      <div className={`${styles.postControls} flex-row`}>
        <div className={`${styles.userButtons} flex-row`}>
          <Button
            className={styles.likeButton}
            onClick={() => onLikePost(post.id, isPostLiked)}
            aria-label="Like post"
            title="Like post"
          >
            <HeartIcon
              className={isPostLiked ? styles.likedHeartIcon : styles.heartIcon}
              fill={isPostLiked ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span className={styles.likeCount}>{post._count.likes}</span>
          </Button>

          <Modal
            open={isCommentsOpen}
            onOpenChange={setIsCommentsOpen}
            title={`Comments`}
            description={`${post.title}`}
            footer={<CommentInput onCreateComment={createComment} />}
            trigger={
              <Button
                className={styles.commentButton}
                aria-label="View comments"
                title="View comments"
              >
                <MessageSquareTextIcon
                  className={styles.messageSquareTextIcon}
                  aria-hidden="true"
                />
                <span className={styles.commentCount}>
                  {post._count.comments}
                </span>
              </Button>
            }
          >
            {isCommentsOpen && (
              <PostComments postId={post.id} postAuthorId={postAuthorId} />
            )}
          </Modal>
        </div>

        {isPostAuthor && (
          <div className={`${styles.authorControls} flex-row`}>
            <Link
              className={`${styles.editLink} flex-row`}
              to={`/posts/${post.id}/edit`}
              aria-label="Edit post"
              title="Edit post"
            >
              <EditIcon className={styles.editIcon} aria-hidden="true" />
            </Link>

            <Button
              className={styles.deleteButton}
              onClick={handleDeleteClick}
              isLoading={isDeletingPost}
              aria-label="Delete post"
              title="Delete post"
            >
              <TrashIcon className={styles.trashIcon} aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
