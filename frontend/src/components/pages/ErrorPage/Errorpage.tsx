import styles from './ErrorPage.module.css';
import { Link } from 'react-router';
import { ArrowLeftIcon } from 'lucide-react';

export default function ErrorPage() {
  return (
    <div className={`${styles.errorPage} flex-column`}>
      <h1 className={styles.errorMessage}>Oh no, this page doesn't exist!</h1>
      <Link
        to="/"
        replace
        className={`${styles.linkButton} flex-row`}
        aria-label="Return to home"
        title="Return to home"
      >
        <ArrowLeftIcon
          className={styles.returnIcon}
          size={32}
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}
