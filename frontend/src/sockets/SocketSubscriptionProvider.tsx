import { useAuth } from '@/hooks/useAuth';
import { useEffect, type ReactNode } from 'react';
import { socket } from './socket';
import { useFollowEvents } from './listeners/useFollowEvents';

interface SocketSubscriptionProviderProps {
  children: ReactNode;
}

export function SocketSubscriptionProvider({
  children,
}: SocketSubscriptionProviderProps) {
  const { user } = useAuth();

  // Connecting and disconnecting authenticated user
  useEffect(() => {
    if (!user) {
      socket.disconnect();
      return;
    }

    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, [user]);

  // Binding global socket listeners
  useFollowEvents(socket, user!);

  return children;
}
