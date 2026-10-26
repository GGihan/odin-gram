import { z } from 'zod';
import { VMSG } from '../constants/error-messages';

export const uuidField = (fieldName = 'id') =>
  z.uuid({ message: VMSG.INVALID_UUID(fieldName) });

export const idField = (fieldName = 'id') =>
  z.coerce
    .number({ message: VMSG.INVALID_TYPE(fieldName, 'number') })
    .int({ message: VMSG.POSITIVE_INT(fieldName) })
    .positive({ message: VMSG.POSITIVE_INT(fieldName) });

export const uuidSchema = (paramName = 'id') =>
  z.object({
    [paramName]: uuidField(paramName),
  });

export const idSchema = (paramName = 'id') =>
  z.object({
    [paramName]: idField(paramName),
  });
