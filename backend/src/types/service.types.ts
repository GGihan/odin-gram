import type { ViewerContext } from '../context/context.types';

export interface ServiceResult<T> {
  data: T;
  pagination?: {
    hasMore: boolean;
    nextCursor: string | null;
  };
  context?: ViewerContext;
}
