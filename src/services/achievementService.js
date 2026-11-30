import { EMPTY_STATS } from '../game/achievements';
import { supabase } from './supabaseClient';

/**
 * Soma o resumo da(s) partida(s) às estatísticas da pessoa logada e
 * devolve os ids das conquistas desbloqueadas agora (array, possivelmente vazio).
 */
export async function recordGame(run) {
  const { data, error } = await supabase.rpc('record_game', {
    p_kills: run.kills,
    p_deaths: run.deaths,
    p_wins_easy: run.winsEasy,
    p_wins_medium: run.winsMedium,
    p_wins_hard: run.winsHard,
    p_flawless_wins: run.flawlessWins,
  });
  if (error) throw error;
  return data ?? [];
}

/**
 * Estatísticas e conquistas da própria pessoa (a RLS já garante que só
 * os dados dela voltam). `unlocked` é { [id]: data ISO de desbloqueio }.
 */
export async function fetchMyAchievements(userId) {
  const [statsRes, unlockedRes] = await Promise.all([
    supabase.from('player_stats').select('*').eq('user_id', userId).maybeSingle(),
    supabase
      .from('user_achievements')
      .select('achievement_id, unlocked_at')
      .eq('user_id', userId),
  ]);
  if (statsRes.error) throw statsRes.error;
  if (unlockedRes.error) throw unlockedRes.error;

  return {
    stats: { ...EMPTY_STATS, ...(statsRes.data ?? {}) },
    unlocked: Object.fromEntries(
      unlockedRes.data.map((row) => [row.achievement_id, row.unlocked_at]),
    ),
  };
}