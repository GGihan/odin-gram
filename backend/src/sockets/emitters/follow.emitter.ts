import type { FollowRequestPayload } from '../event.types';
import { getUserRoom } from '../rooms';
import { getIO } from '../socket';

export const followEmitter = {
  requestCreated(receiverId: string, payload: FollowRequestPayload) {
    getIO()
      .to(getUserRoom(receiverId))
      .emit('follow:request_received', payload);
  },
};
