import type { UserSummary } from '../projections/user.projections';

export interface SocketData {
  user: UserSummary;
}

export interface FollowRequestPayload {
  sender: UserSummary;
}

export interface ServerToClientEvents {
  'follow:request_received': (payload: FollowRequestPayload) => void;
}

// export interface ClientToServerEvents {
//   // Add client-emitted events here later (e.g. typing indicators)
// }
