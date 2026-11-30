// Níveis de dificuldade (escolhidos ao clicar em "Start").
//
// Tudo que muda entre Fácil / Médio / Difícil fica aqui, para ajustar sem mexer no engine.

import { CHALLENGE_STAGE_FREQUENCY, TRANSFORM_CHANCE } from './constants';

export const DEFAULT_DIFFICULTY = 'easy';

// Primeira fase NORMAL depois do primeiro Challenging Stage (fase 4 com freq. 3).
export const FIRST_POST_CHALLENGE_STAGE = CHALLENGE_STAGE_FREQUENCY + 1;
// Fase em que acontece o 2º incremento de velocidade.
export const SECOND_SPEED_STAGE = 7;

/**
 * speedTiers: multiplicador de velocidade dos inimigos (entrada, formação e mergulhos).
 *   [fase inicial, multiplicador] — vale o último degrau cuja fase já foi alcançada.
 * entryShooters: inimigos atirando durante a coreografia de entrada (a partir de `fromStage`).
 *   columns:  quantas colunas de entrada (filas) por fase têm atiradores
 *   perColumn: [mín, máx] de atiradores por coluna (1–2)
 * captureMinEnemies: o Boss só captura se houver pelo menos N inimigos na tela (0 = sem exigência).
 * captureCornerAI: com o jogador em nave dupla, o Boss capturador ocupa o lado oposto da tela.
 * transformChance: chance de uma abelha que mergulha se transformar em escorpiões.
 * maxTransformations: transformações de amarelo em escorpiões simultâneas (Infinity = sem teto).
 * maxStage: fase final. Fácil mantém MAX_STAGE (6); Médio/Difícil vão além para que o 2º
 *   incremento de velocidade (fase 7) realmente aconteça.
 */
export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: 'Facil',
    description: 'O jogo padrão.',
    speedTiers: [],
    entryShooters: null,
    transformChance: TRANSFORM_CHANCE,
    captureMinEnemies: 0,
    captureCornerAI: false,
    maxTransformations: 2,
    maxStage: null, // usa MAX_STAGE
  },
  medium: {
    id: 'medium',
    label: 'Medio',
    description: 'Inimigos mais rápidos e atiradores na entrada.',
    speedTiers: [
      [FIRST_POST_CHALLENGE_STAGE, 1.18],
      [SECOND_SPEED_STAGE, 1.32],
    ],
    entryShooters: { fromStage: FIRST_POST_CHALLENGE_STAGE, columns: 2, perColumn: [1, 2] },
    transformChance: TRANSFORM_CHANCE,
    captureMinEnemies: 0,
    captureCornerAI: false,
    maxTransformations: 2,
    maxStage: 9,
  },
  hard: {
    id: 'hard',
    label: 'Dificil',
    description: 'Ainda mais rápido, sem limite de transformações.',
    speedTiers: [
      [FIRST_POST_CHALLENGE_STAGE, 1.3],
      [SECOND_SPEED_STAGE, 1.48],
    ],
    entryShooters: { fromStage: FIRST_POST_CHALLENGE_STAGE, columns: 2, perColumn: [1, 2] },
    transformChance: 0.45, // 45% das abelhas que mergulham
    captureMinEnemies: 4,
    captureCornerAI: true,
    maxTransformations: Infinity,
    maxStage: 9,
  },
};

export const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

export function getDifficulty(id) {
  return DIFFICULTIES[id] ?? DIFFICULTIES[DEFAULT_DIFFICULTY];
}

/** Multiplicador de velocidade dos inimigos para a fase (1 = sem alteração). */
export function speedMultiplier(difficulty, stage) {
  let mult = 1;
  for (const [fromStage, m] of difficulty.speedTiers) {
    if (stage >= fromStage) mult = m;
  }
  return mult;
}

/* ----------------------- Atiradores na entrada (determinístico) ----------------------- */

// PRNG com semente (mulberry32): a mesma fase sempre gera o mesmo resultado.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Decide quais enemies atiram durante a entrada.
 * `columns` = lista de colunas de entrada (filas), cada uma com os índices dos inimigos
 * na ordem em que entram. Depende APENAS de (fase, formato das colunas) — nunca de Math.random.
 * @param {number[][]} columns
 * @returns {Set<number>} índices de inimigos atiradores
 */
export function pickEntryShooters(difficulty, stage, columns) {
  const cfg = difficulty.entryShooters;
  const shooters = new Set();
  if (!cfg || stage < cfg.fromStage || columns.length === 0) return shooters;

  const rand = seeded(stage * 7919 + 17);
  const order = columns.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Nem todas as colunas atiram: só `cfg.columns` delas (sempre menos que o total).
  const count = Math.min(cfg.columns, Math.max(1, columns.length - 1));
  const [minPer, maxPer] = cfg.perColumn;
  for (const colIdx of order.slice(0, count)) {
    const members = columns[colIdx];
    const per = Math.min(members.length, minPer + Math.floor(rand() * (maxPer - minPer + 1)));
    const slots = members.map((_, i) => i);
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }
    for (const s of slots.slice(0, per)) shooters.add(members[s]);
  }
  return shooters;
}