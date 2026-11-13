import { Outlet } from 'react-router';
import styles from './App.module.css';
import Header from './components/ui/Header/Header';
import Footer from './components/ui/Footer/Footer';
import { useMediaQuery } from './hooks/userMediaQuery';

function App() {
  const isMobile = useMediaQuery('(max-width: 1028px)');

  return (
    <div className={styles.appShell}>
      {!isMobile && <Header className={styles.header} />}

      {/* <div className="app-nav">
          <MainNav />
        </div> */}

      <main className={styles.main}>
        <Outlet />
      </main>

      {!isMobile && <Footer className={styles.footer} />}
    </div>
  );
}

export default App;
