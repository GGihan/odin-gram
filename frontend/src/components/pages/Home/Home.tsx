import type { PostListResponse } from '@backend/api';
import styles from './Home.module.css';
import useSWR from 'swr';
import { apiClient } from '@/config/api';
import PostCard from '@/components/cards/PostCard/PostCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';

const postsFetcher = (url: string) =>
  apiClient<PostListResponse>(url).then((res) => res.data);

export default function Home() {
  const {
    data: posts,
    error: postsError,
    isLoading: isLoadingPosts,
    mutate: refetchPosts,
  } = useSWR(
    `/users/c78bfec1-a3b8-4708-9545-bb173e5bb870/posts`,
    postsFetcher,
    {
      revalidateOnFocus: false,
    },
  );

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
      <p>This is home!</p>
      <p>This is home!</p>
      <h1>Just testing</h1>
      <div>
        <p>
          HELLO There WIth different sizes just to asj dsaj ajss ajsns jfnfkjks
          nfj
        </p>
      </div>
      <p>NEXT</p>
      <section>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </section>
    </div>
  );
}
