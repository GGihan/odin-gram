import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import styles from './MainNav.module.css';
import logoutIcon from '@/assets/icons/log-out.svg';
import homeIcon from '@/assets/icons/home.svg';
import Button from '../Button/Button';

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

  const navLinks = [
    { to: '/home', label: 'Home', icon: homeIcon, show: true },
    // { to: "/friends", label: "Friends", icon: friends, show: true },
    // { to: "/profile", label: "Profile", icon: profile, show: true },
  ];

  return (
    <nav className={combinedClassName}>
      <ul className={styles.menuList}>
        {navLinks
          .filter((link) => link.show)
          .map((link) => (
            <li key={link.label} className={styles.menuItem}>
              <NavLink to={link.to} className={styles.linkGroup}>
                <img
                  className={styles.linkIcon}
                  src={link.icon}
                  alt=""
                  width="24"
                  height="24"
                  aria-hidden="true"
                />
                <p className={styles.linkText}>{link.label}</p>
              </NavLink>
            </li>
          ))}

        {user && (
          <li className={`${styles.menuItem} flex-row`}>
            <Button
              className={styles.logoutButton}
              direction="column"
              onClick={handleLogout}
            >
              <img
                className={styles.linkIcon}
                src={logoutIcon}
                alt=""
                width="24"
                height="24"
                aria-hidden="true"
              />
              <p className={styles.linkText}>Logout</p>
            </Button>
          </li>
        )}
      </ul>
    </nav>
  );
}
