import useSWR from 'swr';
import { AuthContext } from '@/hooks/useAuth';
import { apiClient, ApiError } from '@/config/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import type { UserSummaryDto, UserSummaryResponse } from '@backend/api';
import type { PropsWithChildren } from 'react';

export default function AuthProvider({ children }: PropsWithChildren) {
  const {
    data: user,
    error: authError,
    isLoading: isLoadingAuth,
    mutate: mutateUser,
  } = useSWR<UserSummaryDto | null>(
    '/auth/me',
    async (url: string) => {
      const response = await apiClient<UserSummaryResponse>(url);
      return response.data;
    },
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  );

  const login = async (newUser: UserSummaryDto) => {
    await mutateUser(newUser, { revalidate: false });
  };

  const logout = async () => {
    try {
      await apiClient('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      if (error instanceof ApiError) {
        console.error(`Logout failed (${error.status}):`, error.message);
      } else if (error instanceof Error) {
        console.error('Logout failed:', error.message);
      }
    } finally {
      await mutateUser(null, { revalidate: false });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: authError || !user ? null : user,
        isLoadingAuth,
        mutateUser,
        login,
        logout,
      }}
    >
      {isLoadingAuth ? (
        <div className="loading-container">
          <LoadingSpinner size="4rem" />
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}
