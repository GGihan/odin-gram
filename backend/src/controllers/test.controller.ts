import type { RequestHandler } from 'express';

export const createTestMessage: RequestHandler = async (req, res) => {
  const { message, count, bodyId } = req.body;
  const { messageId } = req.params;

  // testService

  return res.status(201).json({
    success: true,
    message: 'Test message created.',
    data: {
      message: `${message} with ${count}`,
      uuid: `with id of ${messageId}`,
      bodyId,
    },
  });
};
