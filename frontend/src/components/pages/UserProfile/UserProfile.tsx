import { usePosts } from '@/hooks/usePosts';
import styles from './UserProfile.module.css';
import { useNavigate, useParams } from 'react-router';
import { useUser } from '@/hooks/useUser';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import PostCard from '@/components/cards/PostCard/PostCard';
import Button from '@/components/ui/Button/Button';
import { useAuth } from '@/hooks/useAuth';
import { useViewerSelector } from '@/hooks/useViewerContext';
import Modal from '@/components/ui/Modal/Modal';
import { useState } from 'react';
import EditProfile from '@/components/modals/EditProfile/EditProfile';
import { useFollowing, useFollowOutgoingRequests } from '@/hooks/useFollows';
import Followers from '@/components/modals/Followers/Followers';
import Following from '@/components/modals/Following/Following';
import { useMediaQuery } from '@/hooks/userMediaQuery';
import { LogOutIcon } from 'lucide-react';

export default function UserProfile() {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 1023px)');
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isFollowersOpen, setIsFollowersOpen] = useState(false);
  const [isFollowingOpen, setIsFollowingOpen] = useState(false);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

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

  const {
    user,
    userError,
    isLoadingUser,
    editProfile,
    editAvatar,
    deleteAvatar,
  } = useUser(userId);

  const { createRequest, cancelRequest } = useFollowOutgoingRequests(false);

  const { removeFollow } = useFollowing(undefined, false);

  const isFollowedByMe = useViewerSelector((state) =>
    userId ? (state.users?.[userId]?.isFollowing ?? false) : false,
  );

  const hasPendingRequest = useViewerSelector((state) =>
    userId ? (state.users?.[userId]?.hasPendingRequest ?? false) : false,
  );

  const handleLogout = async () => {
    await logout();
    await navigate('/login', { replace: true });
  };

  const handleFollow = async () => {
    if (!userId || isSubmittingRequest) return;

    try {
      setIsSubmittingRequest(true);

      if (isFollowedByMe) {
        await removeFollow(userId);
      } else if (hasPendingRequest) {
        await cancelRequest(userId);
      } else {
        await createRequest(userId);
      }
    } catch {
      // Handled by toast/rollback inside the hook
    } finally {
      setIsSubmittingRequest(false);
    }
  };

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
            <Modal
              open={isFollowersOpen}
              onOpenChange={setIsFollowersOpen}
              title={`Followers`}
              bodyClassName={styles.followModalBody}
              trigger={
                <Button className={styles.statButton}>
                  <strong className={styles.count}>
                    {user._count.incomingFollows}
                  </strong>
                  <span>followers</span>
                </Button>
              }
            >
              {isFollowersOpen && <Followers userId={userId} />}
            </Modal>
          </li>
          <li className={`${styles.statItem} flex-row`}>
            <Modal
              open={isFollowingOpen}
              onOpenChange={setIsFollowingOpen}
              title={`Following`}
              bodyClassName={styles.followModalBody}
              trigger={
                <Button className={styles.statButton}>
                  <strong className={styles.count}>
                    {user._count.outgoingFollows}
                  </strong>
                  <span>following</span>
                </Button>
              }
            >
              {isFollowingOpen && <Following userId={userId} />}
            </Modal>
          </li>
        </ul>

        {hasBio && <div className={styles.bio}>{user.profile?.bio}</div>}

        <div className={`${styles.profileActions} flex-row`}>
          {isSelf ? (
            <>
              <Modal
                open={isEditProfileOpen}
                onOpenChange={setIsEditProfileOpen}
                title={`Edit profile`}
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

              {isMobile && (
                <Button
                  className={styles.logoutButton}
                  onClick={handleLogout}
                  aria-label="Logout"
                >
                  <LogOutIcon className={styles.linkIcon} aria-hidden="true" />
                  <p className={styles.linkText}>Logout</p>
                </Button>
              )}
            </>
          ) : (
            <Button
              className={styles.followButton}
              onClick={handleFollow}
              isLoading={isSubmittingRequest}
            >
              {isFollowedByMe
                ? 'Unfollow'
                : hasPendingRequest
                  ? 'Cancel request'
                  : 'Follow'}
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
