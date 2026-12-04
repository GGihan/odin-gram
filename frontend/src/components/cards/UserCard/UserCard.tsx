import type { ReactNode } from 'react';
import styles from './UserCard.module.css';
import { useViewerSelector } from '@/hooks/useViewerContext';
import { Link } from 'react-router';

interface UserCardUser {
  id: string;
  profile: {
    displayName: string;
    avatarUrl: string;
  } | null;
}

interface UserCardViewerState {
  isFollowedByMe: boolean;
  hasPendingRequest: boolean;
}

interface UserCardProps {
  user: UserCardUser;
  actions?: ReactNode | ((state: UserCardViewerState) => ReactNode);
}

export function UserCard({ user, actions }: UserCardProps) {
  const isFollowedByMe = useViewerSelector(
    (state) => state.users?.[user.id]?.isFollowing ?? false,
  );
  const hasPendingRequest = useViewerSelector(
    (state) => state.users?.[user.id]?.hasPendingRequest ?? false,
  );

  const renderedActions =
    typeof actions === 'function'
      ? actions({ isFollowedByMe, hasPendingRequest })
      : actions;

  return (
    <li className={`${styles.card} flex-row`}>
      <img
        className={styles.avatar}
        src={user.profile?.avatarUrl}
        alt=""
        width="40"
        height="40"
      />

      <Link className={styles.name} to={`/users/${user.id}`}>
        {user.profile?.displayName}
      </Link>

      {renderedActions && (
        <div className={styles.actions}>{renderedActions}</div>
      )}
    </li>
  );
}
