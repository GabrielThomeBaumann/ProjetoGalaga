import { createContext, useContext, useState } from 'react';
import { EMPTY_RUN, addRuns } from '../game/achievements';

const PendingScoreContext = createContext(null);

// Partida jogada sem conta: guarda a pontuação E a dificuldade em que foi feita
// (cada dificuldade tem seu próprio ranking), além do resumo das partidas
// (abates, mortes, vitórias) para as conquistas. Tudo só em memória.
export function PendingScoreProvider({ children }) {
  const [pending, setPending] = useState(null); // null = nada pendente
  const [run, setRun] = useState(null); // resumo acumulado das partidas sem conta

  // Na mesma dificuldade mantém a maior pontuação; em outra, fica a mais recente.
  const setPendingScore = (score, difficulty = 'easy') => {
    setPending((prev) => {
      if (score === null) return null;
      if (prev && prev.difficulty === difficulty) {
        return { score: Math.max(prev.score, score), difficulty };
      }
      return { score, difficulty };
    });
  };

  // Estatísticas de TODAS as partidas jogadas sem conta (somam entre si).
  const addPendingRun = (newRun) => {
    setRun((prev) => addRuns(prev ?? EMPTY_RUN, newRun));
  };

  const clearPendingRun = () => setRun(null);

  return (
    <PendingScoreContext.Provider
      value={{
        pendingScore: pending?.score ?? null,
        pendingDifficulty: pending?.difficulty ?? null,
        setPendingScore,
        pendingRun: run,
        addPendingRun,
        clearPendingRun,
      }}
    >
      {children}
    </PendingScoreContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const usePendingScore = () => useContext(PendingScoreContext);