import { Outlet, useLocation } from 'react-router';
import styles from './App.module.css';
import Header from './components/ui/Header/Header';
import Footer from './components/ui/Footer/Footer';
import { useMediaQuery } from './hooks/userMediaQuery';
import MainNav from './components/ui/MainNav/MainNav';
import { useEffect, useRef } from 'react';

function App() {
  const isMobile = useMediaQuery('(max-width: 1023px)');
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  // Reset scrollbar to start, when switching pages for main
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={styles.appShell}>
      {!isMobile && <Header className={styles.header} />}

      <MainNav className={styles.nav} />

      <main className={styles.main} ref={mainRef}>
        <Outlet />
      </main>

      {!isMobile && <Footer className={styles.footer} />}
    </div>
  );
}

export default App;
