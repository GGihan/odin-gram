import { Outlet } from 'react-router';
import styles from './App.module.css';
import Header from './components/ui/Header/Header';
import Footer from './components/ui/Footer/Footer';
import { useMediaQuery } from './hooks/userMediaQuery';
import MainNav from './components/ui/MainNav/MainNav';

function App() {
  const isMobile = useMediaQuery('(max-width: 1028px)');

  return (
    <div className={styles.appShell}>
      {!isMobile && <Header className={styles.header} />}

      <MainNav className={styles.nav} />

      <main className={styles.main}>
        <Outlet />
      </main>

      {!isMobile && <Footer className={styles.footer} />}
    </div>
  );
}

export default App;
