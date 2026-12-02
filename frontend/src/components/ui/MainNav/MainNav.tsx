import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import styles from './MainNav.module.css';
import Button from '../Button/Button';
import {
  BellIcon,
  HomeIcon,
  LogOutIcon,
  PlusIcon,
  UserCircle2Icon,
  UsersIcon,
} from 'lucide-react';
import { useMediaQuery } from '@/hooks/userMediaQuery';

interface MainNavProps {
  className?: string;
}

export default function MainNav({ className }: MainNavProps) {
  const combinedClassName = [styles.navContainer, className]
    .filter(Boolean)
    .join(' ');

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    await navigate('/login', { replace: true });
  };

  const isMobile = useMediaQuery('(max-width: 1023px)');

  const navLinks = [
    { to: '/', label: 'Home', icon: HomeIcon, show: true },
    { to: '/posts/new', label: 'Create', icon: PlusIcon, show: true },
    {
      to: `/users/${user?.id}`,
      label: 'Profile',
      icon: UserCircle2Icon,
      show: true,
    },
    {
      to: `/user-index`,
      label: 'Users',
      icon: UsersIcon,
      show: true,
    },
    {
      to: `/notifications`,
      label: 'Notifications',
      icon: BellIcon,
      show: true,
    },
  ];

  return (
    <nav className={combinedClassName}>
      <ul className={styles.menuList}>
        {navLinks
          .filter((link) => link.show)
          .map(({ to, label, icon: IconComponent }) => (
            <li key={label} className={styles.menuItem}>
              <NavLink to={to} className={styles.linkGroup} aria-label={label}>
                <IconComponent className={styles.linkIcon} aria-hidden="true" />
                <p className={styles.linkText}>{label}</p>
              </NavLink>
            </li>
          ))}

        {user && !isMobile && (
          <li className={`${styles.menuItem} flex-row`}>
            <Button
              className={styles.logoutButton}
              onClick={handleLogout}
              aria-label="Logout"
            >
              <LogOutIcon className={styles.linkIcon} aria-hidden="true" />
              <p className={styles.linkText}>Logout</p>
            </Button>
          </li>
        )}
      </ul>
    </nav>
  );
}
