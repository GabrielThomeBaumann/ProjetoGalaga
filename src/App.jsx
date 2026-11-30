import { Outlet } from 'react-router-dom';
import styles from './styles/App.module.css';

// Todas as rotas (menu, jogo, configurações, login, cadastro, conta, ranking,
// conquistas e 404) são telas cheias com fundo de estrelas, sem navbar.
export default function App() {
  return (
    <div className={styles.shell}>
      <main className={`${styles.main} ${styles.mainCentered}`}>
        <Outlet />
      </main>
    </div>
  );
}