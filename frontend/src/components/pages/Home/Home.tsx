import styles from './Home.module.css';
import PostCard from '@/components/cards/PostCard/PostCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import { usePosts } from '@/hooks/usePosts';

export default function Home() {
  const { posts, postsError, isLoadingPosts, likePost, deletePost } = usePosts({
    type: 'user',
    userId: 'c78bfec1-a3b8-4708-9545-bb173e5bb870',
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
    <div className={styles.homeContainer}>
      <section>
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLikePost={likePost}
            onDeletePost={deletePost}
          />
        ))}
      </section>
    </div>
  );
}
