import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '../game/difficulty';
import StarfieldBackground from '../components/StarfieldBackground';
import { useAuth } from '../contexts/AuthContext';
import styles from './HomePage.module.css';

// Coloque o arquivo da logo em: public/images/galaga-logo.png
const LOGO_SRC = `${import.meta.env.BASE_URL}images/galaga-logo.png`;

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selected, setSelected] = useState(0);
  // 'main' = menu principal; 'difficulty' = escolha da dificuldade (após clicar em Start).
  const [view, setView] = useState('main');
  const [logoFailed, setLogoFailed] = useState(false);
  const itemRefs = useRef([]);

  // Com sessão, o item de login vira "Conta" (área protegida).
  const menuItems = useMemo(() => {
    if (view === 'difficulty') {
      return [
        ...DIFFICULTY_ORDER.map((id) => ({
          key: id,
          label: DIFFICULTIES[id].label,
          action: () => navigate(`/game?difficulty=${id}`),
        })),
        { key: 'back', label: 'Voltar', action: () => setView('main') },
      ];
    }
    return [
      { key: 'start', label: 'Start', action: () => setView('difficulty') },
      { key: 'leaderboard', label: 'Leaderboard', action: () => navigate('/leaderboard') },
      { key: 'achievements', label: 'Conquistas', action: () => navigate('/achievements') },
      user
        ? { key: 'account', label: 'Conta', action: () => navigate('/account') }
        : { key: 'login', label: 'Login', action: () => navigate('/login') },
      { key: 'settings', label: 'Configurações', action: () => navigate('/settings') },
    ];
  }, [user, view, navigate]);

  const itemCount = menuItems.length;

  // Ao trocar de menu, a seleção volta ao primeiro item.
  useEffect(() => {
    setSelected(0);
  }, [view]);

  // Navegação por teclado: ↑ ↓ movem a seta; Enter/Espaço ativam (nativo do botão);
  // Esc volta da escolha de dificuldade ao menu principal.
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Escape' && view === 'difficulty') {
        setView('main');
        return;
      }
      if (e.code !== 'ArrowDown' && e.code !== 'ArrowUp') return;
      e.preventDefault();
      const step = e.code === 'ArrowDown' ? 1 : -1;
      setSelected((current) => {
        const next = (current + step + itemCount) % itemCount;
        itemRefs.current[next]?.focus();
        return next;
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [itemCount, view]);

  return (
    <section className={styles.page}>
      <StarfieldBackground />

      <div className={styles.content}>
        {logoFailed ? (
          <h1 className={styles.fallbackTitle}>GALAGA</h1>
        ) : (
          <img
            className={styles.logo}
            src={LOGO_SRC}
            alt="Galaga"
            onError={() => setLogoFailed(true)}
          />
        )}

        {view === 'difficulty' && <p className={styles.subtitle}>Dificuldade</p>}

        <nav
          className={styles.menu}
          aria-label={view === 'difficulty' ? 'Escolha a dificuldade' : 'Menu principal'}
        >
          {menuItems.map((item, index) => (
            <button
              key={`${view}-${item.key}`}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              className={styles.item}
              data-selected={selected === index}
              autoFocus={index === 0}
              onMouseEnter={() => itemRefs.current[index]?.focus()}
              onFocus={() => setSelected(index)}
              onClick={item.action}
            >
              <span className={styles.arrow} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {view === 'difficulty' && (
          <p className={styles.hint}>
            {DIFFICULTIES[DIFFICULTY_ORDER[selected]]?.description ?? ''}
          </p>
        )}
      </div>
    </section>
  );
}