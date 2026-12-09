import toast from 'react-hot-toast';
import { useSocketEvent, type ClientSocket } from '../useSocketEvent';
import { mutate } from 'swr';
import { createFollowsKey } from '@/hooks/useFollows';
import { unstable_serialize } from 'swr/infinite';
import { mergeViewerContext } from '@/hooks/useViewerContext';
import type { UserSummaryDto } from '@backend/api';

export function useFollowEvents(
  socket: ClientSocket,
  currentUser: UserSummaryDto | null | undefined,
) {
  useSocketEvent(socket, 'follow:request_created', (payload) => {
    toast(`Follow request from ${payload.source.profile?.displayName}!`);

    const cacheKey = unstable_serialize(
      createFollowsKey('/follows/requests/incoming'),
    );

    void mutate(cacheKey);
  });

  useSocketEvent(socket, 'follow:request_canceled', () => {
    const cacheKey = unstable_serialize(
      createFollowsKey('/follows/requests/incoming'),
    );

    void mutate(cacheKey);
  });

  useSocketEvent(socket, 'follow:request_accepted', (payload) => {
    toast(
      `${payload.source.profile?.displayName} has accepted your follow request!`,
    );

    mergeViewerContext({
      users: {
        [payload.source.id]: { hasPendingRequest: false, isFollowing: true },
      },
    });

    const cacheKey = unstable_serialize(
      createFollowsKey('/follows/requests/outgoing'),
    );

    void mutate(cacheKey);

    if (currentUser?.id) {
      void mutate(
        unstable_serialize(
          createFollowsKey(`/users/${currentUser.id}/following`),
        ),
      );
    }
  });

  useSocketEvent(socket, 'follow:request_declined', (payload) => {
    mergeViewerContext({
      users: { [payload.source.id]: { hasPendingRequest: false } },
    });

    const cacheKey = unstable_serialize(
      createFollowsKey('/follows/requests/outgoing'),
    );

    void mutate(cacheKey);
  });
}
