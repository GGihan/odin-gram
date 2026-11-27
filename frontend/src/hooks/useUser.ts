import { apiClient, ApiError } from '@/config/api';
import type {
  ProfileBaseDto,
  ProfileBaseResponse,
  UserPageDataResponse,
} from '@backend/api';
import toast from 'react-hot-toast';
import useSWR from 'swr';

export type ProfileUpdateData = {
  displayName?: string;
  bio?: string;
};

const userFetcher = (url: string) =>
  apiClient<UserPageDataResponse>(url).then((res) => res.data);

export function useUser(userId?: string, enabled = true) {
  const getKey = () => {
    if (!enabled || !userId) return null;

    return `/users/${userId}`;
  };

  const {
    data: user,
    error: userError,
    isLoading: isLoadingUser,
    isValidating: isValidatingUser,
    mutate: refetchUser,
  } = useSWR(getKey, userFetcher, {
    revalidateOnFocus: false,
  });

  const updateCachedUserProfile = async (updatedProfile: ProfileBaseDto) => {
    await refetchUser(
      (currentUser) => {
        if (!currentUser) return currentUser;

        return {
          ...currentUser,
          profile: updatedProfile,
        };
      },
      { revalidate: false },
    );
  };

  const editProfile = async (updateData: ProfileUpdateData) => {
    try {
      const response = await apiClient<ProfileBaseResponse>(`/profiles`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });

      await updateCachedUserProfile(response.data);
      toast.success('Profile updated');
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not update profile');
      }
      throw error;
    }
  };

  const editAvatar = async (avatarFile: File) => {
    const formData = new FormData();
    formData.append('avatar', avatarFile);

    try {
      const response = await apiClient<ProfileBaseResponse>(
        '/profiles/avatar',
        {
          method: 'PATCH',
          body: formData,
        },
      );

      await updateCachedUserProfile(response.data);
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not update profile');
      }
      throw error;
    }
  };

  const deleteAvatar = async () => {
    try {
      const response = await apiClient<ProfileBaseResponse>(
        `/profiles/avatar`,
        {
          method: 'DELETE',
        },
      );

      await updateCachedUserProfile(response.data);
    } catch (error: unknown) {
      if (
        error instanceof ApiError &&
        error.status >= 401 &&
        error.status < 500
      ) {
        toast.error(error.message);
      } else {
        toast.error('Could not delete avatar');
      }
      throw error;
    }
  };

  return {
    user,
    userError,
    isLoadingUser,
    isValidatingUser,
    editProfile,
    editAvatar,
    deleteAvatar,
  };
}
