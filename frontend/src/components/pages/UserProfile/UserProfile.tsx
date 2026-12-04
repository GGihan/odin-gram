import { useParams } from 'react-router';
import { usePosts } from '@/hooks/usePosts';
import { useUser } from '@/hooks/useUser';
import styles from './UserProfile.module.css';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import PostCard from '@/components/cards/PostCard/PostCard';
import Button from '@/components/ui/Button/Button';
import ProfileBanner from '@/components/banners/ProfileBanner/ProfileBanner';

export default function UserProfile() {
  const { userId } = useParams<{ userId: string }>();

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

  if (userError) return <div>Failed to load user</div>;

  if (isLoadingUser || !user) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="3rem" />
      </div>
    );
  }

  return (
    <div className={`${styles.pageContainer} flex-column`}>
      <ProfileBanner
        key={user.id}
        user={user}
        onEditProfile={editProfile}
        onEditAvatar={editAvatar}
        onDeleteAvatar={deleteAvatar}
      />

      <section className={`${styles.postsSection} flex-column`}>
        <h2 className={styles.sectionTitle}>Posts</h2>

        {postsError ? (
          <div>Failed to load posts</div>
        ) : isLoadingPosts ? (
          <div className="loading-container">
            <LoadingSpinner size="2rem" />
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">No posts yet...</div>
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
