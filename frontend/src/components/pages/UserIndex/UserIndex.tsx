import SearchBar from '@/components/ui/SearchBar/SearchBar';
import styles from './UserIndex.module.css';
import { useState } from 'react';
import { useUsers } from '@/hooks/useUsers';
import { useFollowing, useFollowOutgoingRequests } from '@/hooks/useFollows';
import { UserCard } from '@/components/cards/UserCard/UserCard';
import Button from '@/components/ui/Button/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';

export default function UserIndex() {
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingUserIds, setPendingUserIds] = useState<Set<string>>(new Set());

  const {
    users,
    usersError,
    isLoadingUsers,
    hasMore,
    loadMore,
    isLoadingMore,
  } = useUsers({ search: searchQuery });

  const { removeFollow } = useFollowing(undefined, false);

  const { createRequest, cancelRequest } = useFollowOutgoingRequests(false);

  const runAction = async (
    targetUserId: string,
    action: (id: string) => Promise<void>,
  ) => {
    // Prevent duplicate clicks while this specific user is already in-flight
    if (pendingUserIds.has(targetUserId)) return;

    setPendingUserIds((prev) => new Set(prev).add(targetUserId));
    try {
      await action(targetUserId);
    } finally {
      setPendingUserIds((prev) => {
        const next = new Set(prev);
        next.delete(targetUserId);
        return next;
      });
    }
  };

  return (
    <div className={`${styles.pageContainer} flex-column`}>
      <SearchBar
        placeholder="Search users..."
        onSearch={setSearchQuery}
        debounceMs={300}
      />

      <ul className={`${styles.usersList} flex-column`}>
        {isLoadingUsers ? (
          <div className="loading-container">
            <LoadingSpinner size="3rem" />
          </div>
        ) : usersError ? (
          <div className="fetch-error-container">Failed to load users</div>
        ) : users.length === 0 ? (
          <div className="empty-state">No results yet...</div>
        ) : (
          <>
            {users.map((user) => {
              const isPending = pendingUserIds.has(user.id);

              return (
                <UserCard
                  key={user.id}
                  user={user}
                  actions={({ isFollowedByMe, hasPendingRequest }) =>
                    isFollowedByMe ? (
                      <Button
                        className={styles.removeFollowButton}
                        onClick={() => runAction(user.id, removeFollow)}
                        isLoading={isPending}
                      >
                        Unfollow
                      </Button>
                    ) : hasPendingRequest ? (
                      <Button
                        className={styles.cancelRequestButton}
                        onClick={() => runAction(user.id, cancelRequest)}
                        isLoading={isPending}
                      >
                        Cancel
                      </Button>
                    ) : (
                      <Button
                        className={styles.createRequestButton}
                        onClick={() => runAction(user.id, createRequest)}
                        isLoading={isPending}
                      >
                        Follow
                      </Button>
                    )
                  }
                />
              );
            })}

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
      </ul>
    </div>
  );
}
