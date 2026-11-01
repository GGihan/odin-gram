import { BadRequestError } from '../errors/app.error';

export function assertNotSelf(
  sourceId: string,
  targetId: string,
  action = 'follow',
): void {
  if (sourceId === targetId) {
    throw new BadRequestError(`Cannot ${action} yourself`);
  }
}
