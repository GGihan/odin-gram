import styles from './Home.module.css';
import PostCard from '@/components/cards/PostCard/PostCard';
import Button from '@/components/ui/Button/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import { usePosts } from '@/hooks/usePosts';
import { Link } from 'react-router';

export default function Home() {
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
    type: 'feed',
  });

  if (postsError) return <div>{'Failed to load posts'}</div>;

  if (isLoadingPosts || !posts) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="4rem" />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="empty-state">
        <p className={styles.emptyText}>
          No posts yet.{' '}
          <Link className={styles.linkButton} to="/user-index">
            Follow users
          </Link>{' '}
          or{' '}
          <Link className={styles.linkButton} to="/posts/new">
            share something
          </Link>{' '}
          to fill your feed.
        </p>
      </div>
    );
  }

  return (
    <div className={`${styles.homeContainer} flex-column`}>
      <section className={`${styles.postList} flex-column`}>
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLikePost={likePost}
            onDeletePost={deletePost}
          />
        ))}
      </section>

      {hasMore && (
        <Button
          className={styles.loadMoreButton}
          isLoading={isLoadingMore}
          onClick={loadMore}
        >
          Load more
        </Button>
      )}
    </div>
  );
}
