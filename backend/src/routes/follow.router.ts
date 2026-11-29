import { Router } from 'express';
import { requireAuth } from '../middleware/auth-guards';
import { handleValidation } from '../middleware/handle-validation';
import {
  acceptFollowRequestSchema,
  cancelFollowRequestSchema,
  createFollowRequestSchema,
  declineFollowRequestSchema,
  getIncomingFollowRequestsSchema,
  getOutgoingFollowRequestsSchema,
  removeFollowerSchema,
  removeFollowSchema,
} from '../schemas/follow.schema';
import {
  acceptFollowRequest,
  cancelFollowRequest,
  createFollowRequest,
  declineFollowRequest,
  getIncomingFollowRequests,
  getOutgoingFollowRequests,
  removeFollow,
  removeFollower,
} from '../controllers/follow.controller';

export const followRouter = Router();

followRouter.use(requireAuth);

followRouter.post(
  '/requests',
  handleValidation(createFollowRequestSchema),
  createFollowRequest,
);

followRouter.get(
  '/requests/incoming',
  handleValidation(getIncomingFollowRequestsSchema),
  getIncomingFollowRequests,
);

followRouter.get(
  '/requests/outgoing',
  handleValidation(getOutgoingFollowRequestsSchema),
  getOutgoingFollowRequests,
);

followRouter.delete(
  '/requests/:targetId',
  handleValidation(cancelFollowRequestSchema),
  cancelFollowRequest,
);

followRouter.post(
  '/requests/:sourceId/accept',
  handleValidation(acceptFollowRequestSchema),
  acceptFollowRequest,
);

followRouter.delete(
  '/requests/:sourceId/decline',
  handleValidation(declineFollowRequestSchema),
  declineFollowRequest,
);

followRouter.delete(
  '/followers/:sourceId',
  handleValidation(removeFollowerSchema),
  removeFollower,
);

followRouter.delete(
  '/:targetId',
  handleValidation(removeFollowSchema),
  removeFollow,
);

export default followRouter;
