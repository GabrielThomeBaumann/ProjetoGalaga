import { useLocation, useNavigate } from 'react-router-dom';
import { usePendingScore } from '../contexts/PendingScoreContext';
import { recordGame } from '../services/achievementService';
import { submitScore } from '../services/scoreService';

/**
 * Passo final de login/cadastro.
 * - Se há uma pontuação pendente (partida jogada sem conta), grava no Supabase,
 *   limpa a pendência e leva ao ranking.
 * - Se há estatísticas pendentes, envia para as conquistas. Falha aqui NÃO
 *   bloqueia o login (a pontuação é a parte crítica).
 * - Se não há nada pendente, volta para a página que a pessoa tentava acessar
 *   (ou para o início).
 *
 * Se a gravação da pontuação falhar, lança o erro e MANTÉM tudo pendente em memória.
 */
export function useAfterAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    pendingScore,
    pendingDifficulty,
    setPendingScore,
    pendingRun,
    clearPendingRun,
  } = usePendingScore();
  const from = location.state?.from ?? '/';

  return async function afterAuth() {
    if (pendingScore !== null) {
      await submitScore(pendingScore, pendingDifficulty ?? 'easy');
      setPendingScore(null);
    }

    if (pendingRun !== null) {
      try {
        await recordGame(pendingRun);
      } catch (err) {
        console.error('[conquistas] falha ao registrar as partidas pendentes', err);
      }
      clearPendingRun();
    }

    navigate(pendingScore !== null ? '/leaderboard' : from, { replace: true });
  };
}