import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../contexts/AuthContext';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '../game/difficulty';
import { fetchRanking } from '../services/scoreService';
import formStyles from '../styles/AuthForm.module.css';
import styles from './LeaderboardPage.module.css';

const RANKING_LIMIT = 20;
const scoreFormat = new Intl.NumberFormat('pt-BR');

// Uma coluna de ranking (uma dificuldade).
function RankingColumn({ difficulty, state, userId }) {
  const { status, entries } = state;

  let body;
  if (status === 'loading') {
    body = <p className={styles.state}>Carregando ranking...</p>;
  } else if (status === 'error') {
    body = (
      <p className={`${styles.state} ${styles.stateError}`} role="alert">
        Não foi possível carregar este ranking.
      </p>
    );
  } else if (entries.length === 0) {
    body = <p className={styles.state}>Ninguém registrou pontuação nesta dificuldade ainda.</p>;
  } else {
    body = (
      <div>
        <div className={styles.head} aria-hidden="true">
          <span>#</span>
          <span>Jogador</span>
          <span className={styles.headScore}>Pontos</span>
        </div>
        <ol className={styles.list}>
          {entries.map((entry, index) => {
            const isMe = userId === entry.user_id;
            return (
              <li
                key={entry.user_id}
                className={styles.row}
                data-rank={index < 3 ? index + 1 : undefined}
                data-me={isMe}
              >
                <span className={styles.pos}>{index + 1}</span>
                <span className={styles.name}>
                  {entry.display_name}
                  {isMe && <span className={styles.you}> (você)</span>}
                </span>
                <span className={styles.score}>{scoreFormat.format(entry.best_score)}</span>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  return (
    <section className={styles.column} aria-label={`Ranking ${difficulty.label}`}>
      <h2 className={styles.columnTitle} data-difficulty={difficulty.id}>
        {difficulty.label}
      </h2>
      {body}
    </section>
  );
}

const INITIAL = Object.fromEntries(
  DIFFICULTY_ORDER.map((id) => [id, { status: 'loading', entries: [] }]),
);

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [rankings, setRankings] = useState(INITIAL);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    // Cada dificuldade carrega (e falha) de forma independente.
    DIFFICULTY_ORDER.forEach((id) => {
      fetchRanking(RANKING_LIMIT, id)
        .then((data) => {
          if (active) setRankings((prev) => ({ ...prev, [id]: { status: 'ready', entries: data } }));
        })
        .catch(() => {
          if (active) setRankings((prev) => ({ ...prev, [id]: { status: 'error', entries: [] } }));
        });
    });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const anyError = DIFFICULTY_ORDER.some((id) => rankings[id].status === 'error');

  const retry = () => {
    setRankings(INITIAL);
    setReloadKey((key) => key + 1);
  };

  return (
    <AuthLayout
      title="Ranking"
      subtitle="Maior pontuação de cada jogador, por dificuldade"
      extraWide
      footer={
        <>
          {!user && (
            <p>
              <Link className={formStyles.link} to="/login">
                Entre
              </Link>{' '}
              para registrar sua pontuação aqui.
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
      <div className={styles.columns}>
        {DIFFICULTY_ORDER.map((id) => (
          <RankingColumn
            key={id}
            difficulty={DIFFICULTIES[id]}
            state={rankings[id]}
            userId={user?.id}
          />
        ))}
      </div>

      {anyError && (
        <button
          type="button"
          className={`${formStyles.submit} ${formStyles.secondary}`}
          onClick={retry}
        >
          Tentar de novo
        </button>
      )}
    </AuthLayout>
  );
}