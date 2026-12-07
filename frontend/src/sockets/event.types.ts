import type { UserSummaryDto } from '@backend/api';

export interface FollowRequestPayload {
  sender: UserSummaryDto;
}

export interface ServerToClientEvents {
  'follow:request_received': (payload: FollowRequestPayload) => void;
}

// export interface ClientToServerEvents {
//   // Add client-emitted events here later (e.g. typing indicators)
// }
