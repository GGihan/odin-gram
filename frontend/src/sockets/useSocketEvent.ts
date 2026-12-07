import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { Socket } from 'socket.io-client';
import type { ServerToClientEvents } from './event.types';

export type ClientSocket = Socket<
  ServerToClientEvents
  // ClientToServerEvents
>;

/**
 * Ensures a function retains a stable identity across renders
 * while always invoking the latest version without stale closures.
 */
function useLatestCallback<TArgs extends unknown[]>(
  callback: ((...args: TArgs) => void) | undefined,
): (...args: TArgs) => void {
  const ref = useRef(callback);

  // Runs synchronously before paint to close any potential race condition
  useLayoutEffect(() => {
    ref.current = callback;
  });

  // Stable wrapper identity preserved across entire component lifecycle
  return useCallback((...args: TArgs) => {
    ref.current?.(...args);
  }, []);
}

/**
 * Subscribes to a socket event cleanly with automated cleanup and no stale closures.
 */
export function useSocketEvent<E extends keyof ServerToClientEvents>(
  socket: ClientSocket | null | undefined,
  eventName: E,
  handler: ServerToClientEvents[E] | undefined,
): void {
  const stableHandler = useLatestCallback(
    handler as
      ((...args: Parameters<ServerToClientEvents[E]>) => void) | undefined,
  );

  useEffect(() => {
    if (!socket || !eventName || !handler) return;

    // Socket.IO's internal EventNames<ServerToClientEvents> constraint requires a cast
    // when indexed via a generic key `E`
    const listener = stableHandler as ServerToClientEvents[E];

    socket.on(eventName, listener as never);

    return () => {
      socket.off(eventName, listener as never);
    };
  }, [socket, eventName, handler, stableHandler]);
}
