import type { UserSummaryDto } from '@backend/api';

export interface FollowEventPayload {
  source: UserSummaryDto;
}

export type FollowRequestPayload = FollowEventPayload;

export interface ServerToClientEvents {
  'follow:request_created': (payload: FollowRequestPayload) => void;
  'follow:request_canceled': (payload: FollowRequestPayload) => void;
  'follow:request_accepted': (payload: FollowRequestPayload) => void;
  'follow:request_declined': (payload: FollowRequestPayload) => void;
}

// export interface ClientToServerEvents {
//   // Add client-emitted events here later (e.g. typing indicators)
// }
