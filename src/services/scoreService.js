import { supabase } from './supabaseClient';

/** Ranking público de UMA dificuldade ('easy' | 'medium' | 'hard'), do maior para o menor. */
export async function fetchRanking(limit = 20, difficulty = 'easy') {
  const { data, error } = await supabase
    .from('scores')
    .select('user_id, display_name, best_score, updated_at')
    .eq('difficulty', difficulty)
    .order('best_score', { ascending: false })
    .order('updated_at', { ascending: true }) // desempate: quem chegou primeiro
    .limit(limit);
  if (error) throw error;
  return data;
}

/** Maior pontuação da dificuldade (0 se o ranking estiver vazio). */
export async function fetchTopScore(difficulty = 'easy') {
  const { data, error } = await supabase
    .from('scores')
    .select('best_score')
    .eq('difficulty', difficulty)
    .order('best_score', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data?.best_score ?? 0;
}

/** Recorde do usuário na dificuldade (0 se ele nunca registrou pontuação nela). */
export async function fetchMyHighScore(userId, difficulty = 'easy') {
  const { data, error } = await supabase
    .from('scores')
    .select('best_score')
    .eq('user_id', userId)
    .eq('difficulty', difficulty)
    .maybeSingle();
  if (error) throw error;
  return data?.best_score ?? 0;
}

/** Cria o registro ou atualiza o recorde (por dificuldade) se a nova pontuação for maior. */
export async function submitScore(score, difficulty = 'easy') {
  const { data, error } = await supabase.rpc('submit_score', {
    p_score: score,
    p_difficulty: difficulty,
  });
  if (error) throw error;
  return data;
}