import {
  useFollowers,
  useFollowing,
  useFollowOutgoingRequests,
} from '@/hooks/useFollows';
import styles from './Followers.module.css';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import SearchBar from '@/components/ui/SearchBar/SearchBar';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button/Button';
import { UserCard } from '@/components/cards/UserCard/UserCard';

interface FollowersProps {
  userId: string | undefined;
}

export default function Followers({ userId }: FollowersProps) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingUserIds, setPendingUserIds] = useState<Set<string>>(new Set());

  const {
    follows,
    followsPages,
    followsError,
    isLoadingFollows,
    hasMore,
    loadMore,
    isLoadingMore,
    removeFollower,
  } = useFollowers(userId);

  const { createRequest, cancelRequest } = useFollowOutgoingRequests(false);

  const { removeFollow } = useFollowing(undefined, false);

  const isMyFollowers = user?.id === userId;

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
    const name = follow.source.profile?.displayName || '';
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
        placeholder="Search followers..."
        onSearch={setSearchQuery}
        debounceMs={300}
      />

      {filteredFollows.length === 0 ? (
        <div className="empty-state">No results yet...</div>
      ) : (
        <ul className={`${styles.followerList} flex-column`}>
          {filteredFollows.map((follow) => {
            const isPending = pendingUserIds.has(follow.sourceId);
            const isMe = user?.id === follow.sourceId;

            return (
              <UserCard
                key={follow.sourceId}
                user={follow.source}
                actions={
                  isMe ? undefined : isMyFollowers ? (
                    <Button
                      className={styles.removeFollowerButton}
                      onClick={() => runAction(follow.sourceId, removeFollower)}
                      isLoading={isPending}
                    >
                      Remove
                    </Button>
                  ) : (
                    ({ isFollowedByMe, hasPendingRequest }) =>
                      isFollowedByMe ? (
                        <Button
                          className={styles.removeFollowButton}
                          onClick={() =>
                            runAction(follow.sourceId, removeFollow)
                          }
                          isLoading={isPending}
                        >
                          Unfollow
                        </Button>
                      ) : hasPendingRequest ? (
                        <Button
                          className={styles.cancelRequestButton}
                          onClick={() =>
                            runAction(follow.sourceId, cancelRequest)
                          }
                          isLoading={isPending}
                        >
                          Cancel
                        </Button>
                      ) : (
                        <Button
                          className={styles.createRequestButton}
                          onClick={() =>
                            runAction(follow.sourceId, createRequest)
                          }
                          isLoading={isPending}
                        >
                          Follow
                        </Button>
                      )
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
        </ul>
      )}
    </div>
  );
}
