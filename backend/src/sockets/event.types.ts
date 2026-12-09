import type { UserSummary } from '../projections/user.projections';

export interface SocketData {
  user: UserSummary;
}

export interface FollowEventPayload {
  source: UserSummary;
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
