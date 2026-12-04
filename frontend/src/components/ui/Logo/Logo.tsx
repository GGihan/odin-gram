import styles from './Logo.module.css';
import logoIcon from '@/assets/icons/logo.svg';

interface LogoProps {
  size?: 's' | 'm' | 'ml' | 'l';
  showText?: boolean;
  text?: string;
  className?: string;
}

export default function Logo({
  size = 'm',
  showText = true,
  text = 'Odin-Gram',
  className,
}: LogoProps) {
  return (
    <div className={`${styles.logo} ${styles[size]} ${className ?? ''}`}>
      <img className={styles.icon} src={logoIcon} alt="" aria-hidden="true" />
      {showText && <span className={styles.text}>{text}</span>}
    </div>
  );
}
