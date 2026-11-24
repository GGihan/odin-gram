import { apiClient, ApiError } from '@/config/api';
import type { PostCardDto, PostCardResponse } from '@backend/api';
import toast from 'react-hot-toast';
import useSWR from 'swr';

export type PostUpdateData = {
  title?: string;
  content?: string;
};

const postFetcher = (url: string) =>
  apiClient<PostCardResponse>(url).then((res) => res.data);

export function usePost(postId?: string, enabled = true) {
  const getKey = () => {
    if (!enabled || !postId) return null;

    return `/posts/${postId}`;
  };

  const {
    data: post,
    error: postError,
    isLoading: isLoadingPost,
    isValidating: isValidatingPost,
    mutate: refetchPost,
  } = useSWR(getKey, postFetcher, {
    revalidateOnFocus: false,
  });

  const updateCachedPost = async (updatedPost: PostCardDto) => {
    await refetchPost(
      (currentPost) =>
        currentPost
          ? {
              ...currentPost,
              ...updatedPost,
            }
          : updatedPost,
      { revalidate: false },
    );
  };

  const editPost = async (updateData: PostUpdateData) => {
    try {
      const response = await apiClient<PostCardResponse>(`/posts/${postId}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });

      await updateCachedPost(response.data);
      toast.success('Successfully updated post');
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not update post');
      }
      throw error;
    }
  };

  return {
    post,
    postError,
    isLoadingPost,
    isValidatingPost,
    editPost,
  };
}
