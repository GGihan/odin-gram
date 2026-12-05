import styles from './Following.module.css';
import { useState } from 'react';
import { useFollowing, useFollowOutgoingRequests } from '@/hooks/useFollows';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import Button from '@/components/ui/Button/Button';
import { UserCard } from '@/components/cards/UserCard/UserCard';
import SearchBar from '@/components/ui/SearchBar/SearchBar';
import { useAuth } from '@/hooks/useAuth';

interface FollowingProps {
  userId: string | undefined;
}

export default function Following({ userId }: FollowingProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingUserIds, setPendingUserIds] = useState<Set<string>>(new Set());
  const { user } = useAuth();

  const {
    follows,
    followsPages,
    followsError,
    isLoadingFollows,
    hasMore,
    loadMore,
    isLoadingMore,
    removeFollow,
  } = useFollowing(userId);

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

  // Client-side filtering in memory:
  const filteredFollows = follows?.filter((follow) => {
    const name = follow.target.profile?.displayName || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (followsError) return <div>{'Failed to load follows'}</div>;

  if (isLoadingFollows || !followsPages || !userId) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="3rem" />
      </div>
    );
  }

  return (
    <div className={`${styles.container} flex-column`}>
      <SearchBar
        placeholder="Search following..."
        onSearch={setSearchQuery}
        debounceMs={300}
      />

      {filteredFollows.length === 0 ? (
        <div className="empty-state">No results yet...</div>
      ) : (
        <ul className={`${styles.followingList} flex-column`}>
          {filteredFollows.map((follow) => {
            const isPending = pendingUserIds.has(follow.targetId);
            const isMe = user?.id === follow.targetId;

            return (
              <UserCard
                key={follow.targetId}
                user={follow.target}
                actions={
                  isMe
                    ? undefined
                    : ({ isFollowedByMe, hasPendingRequest }) =>
                        isFollowedByMe ? (
                          <Button
                            className={styles.removeFollowButton}
                            onClick={() =>
                              runAction(follow.targetId, removeFollow)
                            }
                            isLoading={isPending}
                          >
                            Unfollow
                          </Button>
                        ) : hasPendingRequest ? (
                          <Button
                            className={styles.cancelRequestButton}
                            onClick={() =>
                              runAction(follow.targetId, cancelRequest)
                            }
                            isLoading={isPending}
                          >
                            Cancel
                          </Button>
                        ) : !isPending ? (
                          <Button
                            className={styles.createRequestButton}
                            onClick={() =>
                              runAction(follow.targetId, createRequest)
                            }
                            isLoading={isPending}
                          >
                            Follow
                          </Button>
                        ) : undefined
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
        </ul>
      )}
    </div>
  );
}
