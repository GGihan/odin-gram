import { usePosts } from '@/hooks/usePosts';
import styles from './UserProfile.module.css';
import { useParams } from 'react-router';
import { useUser } from '@/hooks/useUser';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import PostCard from '@/components/cards/PostCard/PostCard';
import Button from '@/components/ui/Button/Button';
import { useAuth } from '@/hooks/useAuth';
import { useViewerSelector } from '@/hooks/useViewerContext';
import Modal from '@/components/ui/Modal/Modal';
import { useState } from 'react';
import EditProfile from '@/components/modals/EditProfile/EditProfile';

export default function UserProfile() {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser } = useAuth();
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const {
    user,
    userError,
    isLoadingUser,
    editProfile,
    editAvatar,
    deleteAvatar,
  } = useUser(userId);

  const {
    posts,
    postsError,
    isLoadingPosts,
    hasMore,
    isLoadingMore,
    loadMore,
    likePost,
    deletePost,
  } = usePosts({
    type: 'user',
    userId,
  });

  const isFollowedByMe = useViewerSelector((state) =>
    userId ? (state.users?.[userId]?.isFollowedBy ?? false) : false,
  );

  if (userError) return <div>{'Failed to load user'}</div>;

  if (isLoadingUser || !user) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="3rem" />
      </div>
    );
  }

  const hasBio = Boolean(user.profile?.bio);
  const isSelf = user.id === currentUser?.id;

  return (
    <div className={`${styles.pageContainer} flex-column`}>
      <div className={styles.profileContainer}>
        <img
          className={`${styles.avatar} flex-row`}
          src={user.profile?.avatarUrl}
          alt=""
        />

        <h1 className={styles.displayName}>{user.profile?.displayName}</h1>

        <ul className={styles.stats}>
          <li className={`${styles.statItem} flex-row`}>
            <strong className={styles.count}>{user._count.posts}</strong>
            <span>posts</span>
          </li>
          <li className={`${styles.statItem} flex-row`}>
            <strong className={styles.count}>{user._count.comments}</strong>
            <span>comments</span>
          </li>
          <li className={`${styles.statItem} flex-row`}>
            <strong className={styles.count}>
              {user._count.incomingFollows}
            </strong>
            <span>followers</span>
          </li>
          <li className={`${styles.statItem} flex-row`}>
            <strong className={styles.count}>
              {user._count.outgoingFollows}
            </strong>
            <span>following</span>
          </li>
        </ul>

        {hasBio && <div className={styles.bio}>{user.profile?.bio}</div>}

        <div className={styles.profileActions}>
          {isSelf ? (
            <Modal
              open={isEditProfileOpen}
              onOpenChange={setIsEditProfileOpen}
              title={`Edit profile`}
              // footer={<CommentInput onCreateComment={createComment} />}
              trigger={
                <Button className={styles.editButton}>Edit profile</Button>
              }
            >
              {isEditProfileOpen && (
                <EditProfile
                  userProfile={user.profile}
                  onEditProfile={editProfile}
                  onEditAvatar={editAvatar}
                  onDeleteAvatar={deleteAvatar}
                />
              )}
            </Modal>
          ) : (
            <Button
              className={styles.followButton}
              // onClick={handleFollow}
              // isLoading={isSendingRequest}
            >
              {isFollowedByMe ? 'Unfollow' : 'Follow'}
            </Button>
          )}
        </div>
      </div>

      <section className={`${styles.postsSection} flex-column`}>
        <h2 className={styles.sectionTitle}>Posts</h2>

        {postsError ? (
          <div>Failed to load posts</div>
        ) : isLoadingPosts ? (
          <div className="loading-container">
            <LoadingSpinner size="2rem" />
          </div>
        ) : (
          <>
            <div className={`${styles.postList} flex-column`}>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onLikePost={likePost}
                  onDeletePost={deletePost}
                />
              ))}
            </div>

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
        )}
      </section>
    </div>
  );
}
