interface PaginateOptions<T, K extends keyof T> {
  /**
   * The raw array returned from the database query.
   */
  result: T[];
  limit: number;
  /**
   * The key on the item object used as the unique pagination bookmark.
   *
   * Must reference a unique property on the record (e.g. `'id'` for posts,
   * or `'sourceId'` for follower requests). The value of this key from the
   * last item in the list will be returned as `nextCursor`.
   *
   * @example 'id'
   * @example 'sourceId'
   */
  cursorKey: K;
}

interface PaginatedData<T> {
  /**
   * The sliced list of items for the current page, capped strictly at `limit`.
   */
  items: T[];
  hasMore: boolean;
  /**
   * The string value of the `cursorKey` from the last item in this page,
   * or `null` if there are no more pages. Pass this back to the client.
   */
  nextCursor: string | null;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: {
    hasMore: boolean;
    nextCursor: string | null;
  };
}

/**
 * Slices the look-ahead record from a `limit + 1` query result, determines
 * whether more pages exist, and extracts the unique next cursor.
 *
 * @example
 * const { items, hasMore, nextCursor } = paginate({
 *   result,
 *   limit,
 *   cursorKey: 'id',
 * });
 */
export function paginate<T, K extends keyof T>({
  result,
  limit,
  cursorKey,
}: PaginateOptions<T, K>): PaginatedData<T> {
  const hasMore = result.length > limit;
  const items = hasMore ? result.slice(0, -1) : result;
  const lastItem = items[items.length - 1];

  const nextCursor = hasMore && lastItem ? String(lastItem[cursorKey]) : null;

  return {
    items,
    hasMore,
    nextCursor,
  };
}
