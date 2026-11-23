import styles from './Home.module.css';
import PostCard from '@/components/cards/PostCard/PostCard';
import Button from '@/components/ui/Button/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import { usePosts } from '@/hooks/usePosts';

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
    type: 'user',
    userId: '04b712a2-98ec-4c08-974b-87226a0072f2',
    // userId: '68c2658a-e155-40f3-8185-71621fc48a16',
  });

  if (postsError) return <div>{'Failed to load posts'}</div>;

  if (isLoadingPosts || !posts) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="4rem" />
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
