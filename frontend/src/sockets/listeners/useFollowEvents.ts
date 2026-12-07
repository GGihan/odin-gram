import toast from 'react-hot-toast';
import { useSocketEvent, type ClientSocket } from '../useSocketEvent';
import { mutate } from 'swr';

export function useFollowEvents(socket: ClientSocket) {
  useSocketEvent(socket, 'follow:request_received', (payload) => {
    toast(`Follow request from ${payload.sender.profile?.displayName}!`);

    void mutate('/api/follows/requests/incoming?limit=10');
  });
}
