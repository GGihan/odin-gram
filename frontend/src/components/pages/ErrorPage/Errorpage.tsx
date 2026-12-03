import styles from './ErrorPage.module.css';
import { Link } from 'react-router';
import arrowLeftIcon from '@/assets/icons/arrow-left.svg';

export default function ErrorPage() {
  return (
    <div className={`${styles.errorPage} flex-column`}>
      <h1 className={styles.errorMessage}>Oh no, this page doesn't exist!</h1>
      <Link
        to="/"
        replace
        className={`${styles.linkButton} flex-row`}
        aria-label="Return to home"
      >
        <img
          className={styles.returnImage}
          src={arrowLeftIcon}
          alt=""
          width="24"
          height="24"
        />
      </Link>
    </div>
  );
}
