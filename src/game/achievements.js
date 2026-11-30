import { PLAYER_LIVES } from './constants';

// Estatísticas do jogador (mesmos nomes das colunas de player_stats).
export const EMPTY_STATS = {
  enemies_killed: 0,
  deaths: 0,
  wins_easy: 0,
  wins_medium: 0,
  wins_hard: 0,
  flawless_wins: 0,
};

export const totalWins = (stats) =>
  stats.wins_easy + stats.wins_medium + stats.wins_hard;

// Os ids e os limites precisam bater com a função record_game
// (supabase/achievements.sql), que é quem desbloqueia de verdade.
// `progress` (opcional) alimenta a barra das conquistas cumulativas.
export const ACHIEVEMENTS = [
  {
    id: 'first_kill',
    name: 'Fogo Inaugural',
    description: 'Abata seu primeiro inimigo.',
  },
  {
    id: 'first_loss',
    name: 'Primeira Baixa',
    description: 'Sofra seu primeiro game over. Até os ases já caíram.',
  },
  {
    id: 'first_win',
    name: 'Defensor da Galáxia',
    description: 'Vença uma partida em qualquer dificuldade.',
  },
  {
    id: 'first_win_medium',
    name: 'Sob Pressão',
    description: 'Vença uma partida na dificuldade Médio.',
  },
  {
    id: 'first_win_hard',
    name: 'Ás do Esquadrão',
    description: 'Vença uma partida na dificuldade Difícil.',
  },
  {
    id: 'flawless_win',
    name: 'Intocável',
    description: 'Vença uma partida sem perder nenhuma vida.',
  },
  {
    id: 'kills_100',
    name: 'Caçador de Insetos',
    description: 'Abata 100 inimigos.',
    progress: (stats) => ({ current: stats.enemies_killed, target: 100 }),
  },
  {
    id: 'kills_1000',
    name: 'Flagelo da Colmeia',
    description: 'Abata 1.000 inimigos.',
    progress: (stats) => ({ current: stats.enemies_killed, target: 1000 }),
  },
  {
    id: 'wins_10',
    name: 'Veterano de Guerra',
    description: 'Vença 10 partidas.',
    progress: (stats) => ({ current: totalWins(stats), target: 10 }),
  },
  {
    id: 'wins_50',
    name: 'Lenda do Arcade',
    description: 'Vença 50 partidas.',
    progress: (stats) => ({ current: totalWins(stats), target: 50 }),
  },
];

export function getAchievement(id) {
  return ACHIEVEMENTS.find((a) => a.id === id) ?? null;
}

/* ----------------------------- Resumo de partida ----------------------------- */

// "Run" = o que uma (ou várias) partida(s) acrescenta(m) às estatísticas.
export const EMPTY_RUN = {
  kills: 0,
  deaths: 0,
  winsEasy: 0,
  winsMedium: 0,
  winsHard: 0,
  flawlessWins: 0,
};

/**
 * Resume uma partida terminada.
 * - deaths: 1 se a partida terminou em game over (morte), senão 0.
 * - flawlessWins: vitória sem perder nenhuma vida.
 */
export function buildRun({ status, kills, lives }, difficultyId) {
  const won = status === 'won';
  return {
    kills: kills ?? 0,
    deaths: status === 'lost' ? 1 : 0,
    winsEasy: won && difficultyId === 'easy' ? 1 : 0,
    winsMedium: won && difficultyId === 'medium' ? 1 : 0,
    winsHard: won && difficultyId === 'hard' ? 1 : 0,
    flawlessWins: won && lives >= PLAYER_LIVES ? 1 : 0,
  };
}

/** Soma dois resumos (usado para acumular partidas jogadas sem conta). */
export function addRuns(a, b) {
  return {
    kills: a.kills + b.kills,
    deaths: a.deaths + b.deaths,
    winsEasy: a.winsEasy + b.winsEasy,
    winsMedium: a.winsMedium + b.winsMedium,
    winsHard: a.winsHard + b.winsHard,
    flawlessWins: a.flawlessWins + b.flawlessWins,
  };
}