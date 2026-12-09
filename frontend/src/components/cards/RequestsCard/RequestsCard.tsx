import styles from './RequestsCard.module.css';
import { useEffect, useState } from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/Tabs/Tabs';
import {
  useFollowIncomingRequests,
  useFollowOutgoingRequests,
} from '@/hooks/useFollows';
import { UserCard } from '../UserCard/UserCard';
import Button from '@/components/ui/Button/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';

export default function RequestsCard() {
  const [pendingUserIds, setPendingUserIds] = useState<Set<string>>(new Set());

  const {
    follows: incomingFollows,
    followsError: incomingError,
    isLoadingFollows: isLoadingIncoming,
    hasMore: hasMoreIncoming,
    isLoadingMore: isLoadingMoreIncoming,
    loadMore: loadMoreIncoming,
    mutate: refetchIncoming,
    acceptRequest,
    declineRequest,
  } = useFollowIncomingRequests();

  const {
    follows: outgoingFollows,
    followsError: outgoingError,
    isLoadingFollows: isLoadingOutgoing,
    hasMore: hasMoreOutgoing,
    isLoadingMore: isLoadingMoreOutgoing,
    loadMore: loadMoreOutgoing,
    mutate: refetchOutgoing,
    cancelRequest,
  } = useFollowOutgoingRequests();

  // // manuall useEffect of incoming/outgoing, because only
  // // one of both of them get refetched on page swap without it
  // useEffect(() => {
  //   if (!isLoadingOutgoing) {
  //     void refetchOutgoing();
  //   }
  //   if (!isLoadingIncoming) {
  //     void refetchIncoming();
  //   }
  //  eslint-disable-next-line react-compiler/react-compiler
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, []);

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
    <div className={`${styles.card} flex-column`}>
      <Tabs defaultValue="incoming">
        <TabsList
          className={`${styles.tabList} flex-row`}
          aria-label="Request type"
        >
          <TabsTrigger className={styles.tabButton} value="incoming">
            Incoming
          </TabsTrigger>
          <TabsTrigger className={styles.tabButton} value="outgoing">
            Outgoing
          </TabsTrigger>
        </TabsList>

        <TabsContent
          className={`${styles.incomingList} flex-column`}
          value="incoming"
        >
          {isLoadingIncoming ? (
            <div className="loading-container">
              <LoadingSpinner size="3rem" />
            </div>
          ) : incomingError ? (
            <div className="fetch-error-container">Could not load requests</div>
          ) : incomingFollows.length === 0 ? (
            <div className="empty-state">No requests yet...</div>
          ) : (
            <>
              {incomingFollows.map((follow) => {
                const isPending = pendingUserIds.has(follow.sourceId);

                return (
                  <UserCard
                    key={follow.sourceId}
                    user={follow.source}
                    actions={
                      <div className={`${styles.incomingActions} flex-row`}>
                        <Button
                          className={styles.acceptRequestButton}
                          onClick={() =>
                            runAction(follow.sourceId, acceptRequest)
                          }
                          isLoading={isPending}
                        >
                          Accept
                        </Button>

                        <Button
                          className={styles.declineRequestButton}
                          onClick={() =>
                            runAction(follow.sourceId, declineRequest)
                          }
                          isLoading={isPending}
                        >
                          Decline
                        </Button>
                      </div>
                    }
                  />
                );
              })}

              {hasMoreIncoming && (
                <Button
                  className={styles.loadMoreButton}
                  isLoading={isLoadingMoreIncoming}
                  onClick={loadMoreIncoming}
                >
                  Load more
                </Button>
              )}
            </>
          )}
        </TabsContent>
        <TabsContent
          className={`${styles.outgoingList} flex-column`}
          value="outgoing"
        >
          {isLoadingOutgoing ? (
            <div className="loading-container">
              <LoadingSpinner size="3rem" />
            </div>
          ) : outgoingError ? (
            <div>Could not load requests</div>
          ) : outgoingFollows.length === 0 ? (
            <div className="empty-state">No requests yet...</div>
          ) : (
            <>
              {outgoingFollows.map((follow) => {
                const isPending = pendingUserIds.has(follow.targetId);

                return (
                  <UserCard
                    key={follow.targetId}
                    user={follow.target}
                    actions={
                      <div className={`${styles.outgoingActions} flex-row`}>
                        <Button
                          className={styles.cancelRequestButton}
                          onClick={() =>
                            runAction(follow.targetId, cancelRequest)
                          }
                          isLoading={isPending}
                        >
                          Cancel
                        </Button>
                      </div>
                    }
                  />
                );
              })}

              {hasMoreOutgoing && (
                <Button
                  className={styles.loadMoreButton}
                  isLoading={isLoadingMoreOutgoing}
                  onClick={loadMoreOutgoing}
                >
                  Load more
                </Button>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
