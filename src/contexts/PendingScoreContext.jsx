import { createContext, useContext, useState } from 'react';

const PendingScoreContext = createContext(null);

// Partida jogada sem conta: guarda a pontuação E a dificuldade em que foi feita
// (cada dificuldade tem seu próprio ranking).
export function PendingScoreProvider({ children }) {
  const [pending, setPending] = useState(null); // null = nada pendente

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

  return (
    <PendingScoreContext.Provider
      value={{
        pendingScore: pending?.score ?? null,
        pendingDifficulty: pending?.difficulty ?? null,
        setPendingScore,
      }}
    >
      {children}
    </PendingScoreContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const usePendingScore = () => useContext(PendingScoreContext);