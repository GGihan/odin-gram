import RequestsCard from '@/components/cards/RequestsCard/RequestsCard';
import styles from './Notifications.module.css';

export default function Notifications() {
  return (
    <div className={`${styles.pageContainer} flex-column`}>
      <section
        className={`${styles.section} flex-column`}
        aria-labelledby="requests-title"
      >
        <h2 id="requests-title" className={styles.title}>
          Follow Requests
        </h2>

        <RequestsCard />
      </section>
    </div>
  );
}
