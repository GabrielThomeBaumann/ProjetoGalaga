import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../contexts/AuthContext';
import { ACHIEVEMENTS, EMPTY_STATS } from '../game/achievements';
import { fetchMyAchievements } from '../services/achievementService';
import formStyles from '../styles/AuthForm.module.css';
import styles from './AchievementsPage.module.css';

const dateFormat = new Intl.DateTimeFormat('pt-BR');
const numberFormat = new Intl.NumberFormat('pt-BR');

function AchievementCard({ achievement, stats, unlockedAt }) {
  const isUnlocked = Boolean(unlockedAt);
  const progress = achievement.progress?.(stats);
  const current = progress ? Math.min(progress.current, progress.target) : 0;

  return (
    <li className={styles.card} data-unlocked={isUnlocked}>
      <div className={styles.cardHead}>
        <span className={styles.badge} aria-hidden="true" />
        <h2 className={styles.name}>{achievement.name}</h2>
      </div>

      <p className={styles.description}>{achievement.description}</p>

      {isUnlocked ? (
        <p className={styles.status}>
          Desbloqueada em {dateFormat.format(new Date(unlockedAt))}
        </p>
      ) : progress ? (
        <div className={styles.progress}>
          <div
            className={styles.bar}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={progress.target}
            aria-valuenow={current}
            aria-label={`Progresso de ${achievement.name}`}
          >
            <div
              className={styles.fill}
              style={{ width: `${(current / progress.target) * 100}%` }}
            />
          </div>
          <span className={styles.status}>
            {numberFormat.format(current)} / {numberFormat.format(progress.target)}
          </span>
        </div>
      ) : (
        <p className={styles.status}>Bloqueada</p>
      )}
    </li>
  );
}

export default function AchievementsPage() {
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState({
    status: 'loading', // 'loading' | 'guest' | 'ready' | 'error'
    stats: EMPTY_STATS,
    unlocked: {},
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!user) {
      setState({ status: 'guest', stats: EMPTY_STATS, unlocked: {} });
      return undefined;
    }

    let active = true;
    setState((prev) => ({ ...prev, status: 'loading' }));

    fetchMyAchievements(user.id)
      .then(({ stats, unlocked }) => {
        if (active) setState({ status: 'ready', stats, unlocked });
      })
      .catch((err) => {
        console.error('[conquistas] falha ao carregar', err);
        if (active) setState({ status: 'error', stats: EMPTY_STATS, unlocked: {} });
      });

    return () => {
      active = false;
    };
  }, [user, authLoading, reloadKey]);

  const { status, stats, unlocked } = state;
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;

  const subtitle =
    status === 'ready'
      ? `${unlockedCount} de ${ACHIEVEMENTS.length} desbloqueadas`
      : 'Suas conquistas ficam salvas na sua conta e só você as vê.';

  const notice =
    status === 'guest' ? (
      <>
        Entre ou crie uma conta para salvar suas conquistas e vê-las em qualquer
        dispositivo.
      </>
    ) : null;

  return (
    <AuthLayout
      title="Conquistas"
      subtitle={subtitle}
      notice={notice}
      extraWide
      footer={
        <>
          {status === 'guest' && (
            <p>
              <Link className={formStyles.link} to="/login">
                Entrar
              </Link>
              {' · '}
              <Link className={formStyles.link} to="/register">
                Criar conta
              </Link>
            </p>
          )}
          <Link className={formStyles.link} to="/game">
            Jogar
          </Link>
          <Link className={formStyles.link} to="/">
            Voltar ao menu
          </Link>
        </>
      }
    >
      {status === 'loading' && <p className={styles.state}>Carregando conquistas...</p>}

      {status === 'error' && (
        <>
          <p className={`${styles.state} ${styles.stateError}`} role="alert">
            Não foi possível carregar suas conquistas.
          </p>
          <button
            type="button"
            className={`${formStyles.submit} ${formStyles.secondary}`}
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Tentar de novo
          </button>
        </>
      )}

      {(status === 'ready' || status === 'guest') && (
        <ul className={styles.grid}>
          {ACHIEVEMENTS.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              stats={stats}
              unlockedAt={unlocked[achievement.id]}
            />
          ))}
        </ul>
      )}
    </AuthLayout>
  );
}