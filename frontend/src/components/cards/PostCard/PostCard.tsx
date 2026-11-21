import type { PostCardDto } from '@backend/api';
import styles from './PostCard.module.css';
import { formatCompactDate, formatFullDate } from '@/utils/formatDate';
import { useState } from 'react';
import Button from '@/components/ui/Button/Button';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router';
import {
  mergeViewerContext,
  useViewerSelector,
} from '@/hooks/useViewerContext';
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
}

export default function PostCard({ post }: PostCardProps) {
  const [isDeletingPost, setIsDeletingPost] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const { createComment, isValidatingComments } = usePostComments(
    post.id,
    isCommentsOpen,
  );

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
    (state) => state.posts?.[post.id].isLiked,
  );

  const targetPostId = post.id;
  const postAuthorId = post.author.id;
  const targetKeys = new Set(['/feed', `/users/${postAuthorId}/posts`]);

  const updateCachedLikeCount = (
    targetKeys: Set<string>,
    targetPostId: string,
    nextCount: number,
  ) =>
    mutate<PostCardDto[]>(
      (key) => typeof key === 'string' && targetKeys.has(key),
      (currentPosts) =>
        currentPosts?.map((p) =>
          p.id === targetPostId
            ? {
                ...p,
                _count: {
                  ...p._count,
                  likes: nextCount,
                },
              }
            : p,
        ),
      { revalidate: false },
    );

  const handleLikePost = async () => {
    const prevLiked = isPostLiked ?? false;
    const nextLiked = !prevLiked;

    const prevCount = post._count.likes;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    mergeViewerContext({ posts: { [targetPostId]: { isLiked: nextLiked } } });
    void updateCachedLikeCount(targetKeys, targetPostId, nextCount);
    try {
      await apiClient(`/posts/${targetPostId}/likes`, {
        method: nextLiked ? 'POST' : 'DELETE',
      });
    } catch {
      mergeViewerContext({ posts: { [targetPostId]: { isLiked: prevLiked } } });
      void updateCachedLikeCount(targetKeys, targetPostId, prevCount);
    }
  };

  const handleDeletePost = async () => {
    if (isDeletingPost) return;

    setIsDeletingPost(true);

    try {
      await apiClient(`/posts/${targetPostId}`, {
        method: 'DELETE',
      });

      void mutate<PostCardDto[]>(
        (key) => typeof key === 'string' && targetKeys.has(key),
        (currentPosts) => currentPosts?.filter((p) => p.id !== targetPostId),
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
            onClick={() => handleLikePost()}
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
            footer={
              <CommentInput
                onCreateComment={createComment}
                disabled={isValidatingComments}
              />
            }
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
              onClick={() => handleDeletePost()}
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
