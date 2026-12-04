import Logo from '../Logo/Logo';
import styles from './Header.module.css';

interface HeaderProps {
  className?: string;
}

export default function Header({ className }: HeaderProps) {
  const combinedClassName = [styles.headerContainer, 'flex-row', className]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={combinedClassName}>
      <Logo size="ml" />
    </header>
  );
}
