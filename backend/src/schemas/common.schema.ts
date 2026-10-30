import { z } from 'zod';
import { VMSG } from '../constants/error-messages';

export const uuidField = (fieldName = 'id') =>
  z.uuid({ message: VMSG.INVALID_UUID(fieldName) });

export const idField = (fieldName = 'id') =>
  z.coerce
    .number({ message: VMSG.INVALID_TYPE(fieldName, 'number') })
    .int({ message: VMSG.POSITIVE_INT(fieldName) })
    .positive({ message: VMSG.POSITIVE_INT(fieldName) });

export const uuidSchema = <K extends string = 'id'>(paramName: K = 'id' as K) =>
  z.object({
    [paramName]: uuidField(paramName),
  } as { [P in K]: ReturnType<typeof uuidField> });

export const idSchema = <K extends string = 'id'>(paramName: K = 'id' as K) =>
  z.object({
    [paramName]: idField(paramName),
  } as { [P in K]: ReturnType<typeof idField> });

export const cursorPaginationSchema = z.object({
  limit: z.coerce
    .number(VMSG.INVALID_TYPE('limit', 'number'))
    .int(VMSG.POSITIVE_INT('limit'))
    .min(1, VMSG.MIN_VALUE('limit', 1))
    .max(100, VMSG.MAX_VALUE('limit', 100))
    .default(20),
  cursor: z
    .string(VMSG.INVALID_TYPE('cursor', 'string'))
    .trim()
    .min(1, VMSG.MIN_LENGTH('cursor', 1))
    .optional(),
});
