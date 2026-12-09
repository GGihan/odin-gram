import type { FollowRequestPayload } from '../event.types';
import { getUserRoom } from '../rooms';
import { getIO } from '../socket';

export const followEmitter = {
  requestCreated(targetUserId: string, payload: FollowRequestPayload) {
    getIO()
      .to(getUserRoom(targetUserId))
      .emit('follow:request_created', payload);
  },

  requestCanceled(targetUserId: string, payload: FollowRequestPayload) {
    getIO()
      .to(getUserRoom(targetUserId))
      .emit('follow:request_canceled', payload);
  },

  requestAccepted(targetUserId: string, payload: FollowRequestPayload) {
    getIO()
      .to(getUserRoom(targetUserId))
      .emit('follow:request_accepted', payload);
  },

  requestDeclined(targetUserId: string, payload: FollowRequestPayload) {
    getIO()
      .to(getUserRoom(targetUserId))
      .emit('follow:request_declined', payload);
  },
};
