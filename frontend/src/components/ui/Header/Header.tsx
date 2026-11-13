// import Logo from "../ui/Logo/Logo";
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
      {/* <Logo fontSize={"1rem"} logoSize={"25"} /> */}
      <h1>This is the app Header</h1>
    </header>
  );
}
