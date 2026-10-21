import { Router } from 'express';
import { handleValidation } from '../middleware/handle-validation';
import { createTestMessage } from '../controllers/test.controller';
import { createTestMessageSchema } from '../schemas/test-message.schema';

const testRouter = Router();

testRouter.post(
  '/message/:messageId',
  handleValidation(createTestMessageSchema),
  createTestMessage,
);

export default testRouter;
