import { z } from 'zod';
import { uuidField, uuidSchema, idSchema, idField } from './common.schema';
import { VMSG } from '../constants/error-messages';

export const createTestMessageSchema = {
  params: uuidSchema('messageId'),
  body: z.object({
    message: z
      .string(VMSG.INVALID_TYPE('message', 'string'))
      .trim()
      .min(3, VMSG.MIN_LENGTH('message', 3)),
    count: z
      .number(VMSG.INVALID_TYPE('count', 'number'))
      .int(VMSG.INTEGER('count'))
      .min(3, VMSG.MIN_VALUE('count', 3)),
    bodyId: idField('bodyId'),
  }),
};