-- Conquistas: estatísticas do jogador + conquistas desbloqueadas.
-- Cada pessoa só consegue LER os próprios dados; a escrita é feita apenas
-- pela função record_game (security definer), nunca direto pelo navegador.

create table if not exists public.player_stats (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  enemies_killed bigint not null default 0 check (enemies_killed >= 0),
  deaths         bigint not null default 0 check (deaths >= 0),
  wins_easy      bigint not null default 0 check (wins_easy >= 0),
  wins_medium    bigint not null default 0 check (wins_medium >= 0),
  wins_hard      bigint not null default 0 check (wins_hard >= 0),
  flawless_wins  bigint not null default 0 check (flawless_wins >= 0),
  updated_at     timestamptz not null default now()
);

create table if not exists public.user_achievements (
  user_id        uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null,
  unlocked_at    timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

alter table public.player_stats enable row level security;
alter table public.user_achievements enable row level security;

drop policy if exists "estatisticas proprias" on public.player_stats;
create policy "estatisticas proprias"
  on public.player_stats for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "conquistas proprias" on public.user_achievements;
create policy "conquistas proprias"
  on public.user_achievements for select
  to authenticated
  using (user_id = auth.uid());

-- Sem políticas de insert/update/delete: ninguém grava direto nas tabelas.

create or replace function public.record_game(
  p_kills         integer,
  p_deaths        integer,
  p_wins_easy     integer,
  p_wins_medium   integer,
  p_wins_hard     integer,
  p_flawless_wins integer
) returns text[]
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_stats public.player_stats;
  v_wins  bigint;
  v_new   text[];
begin
  if v_uid is null then
    raise exception 'Não autenticado' using errcode = '28000';
  end if;

  if least(p_kills, p_deaths, p_wins_easy, p_wins_medium, p_wins_hard, p_flawless_wins) < 0
     or p_kills > 100000
     or greatest(p_deaths, p_wins_easy, p_wins_medium, p_wins_hard, p_flawless_wins) > 1000
     or p_flawless_wins > p_wins_easy + p_wins_medium + p_wins_hard then
    raise exception 'Valores inválidos' using errcode = '22023';
  end if;

  insert into public.player_stats as s
    (user_id, enemies_killed, deaths, wins_easy, wins_medium, wins_hard, flawless_wins)
  values
    (v_uid, p_kills, p_deaths, p_wins_easy, p_wins_medium, p_wins_hard, p_flawless_wins)
  on conflict (user_id) do update set
    enemies_killed = s.enemies_killed + excluded.enemies_killed,
    deaths         = s.deaths         + excluded.deaths,
    wins_easy      = s.wins_easy      + excluded.wins_easy,
    wins_medium    = s.wins_medium    + excluded.wins_medium,
    wins_hard      = s.wins_hard      + excluded.wins_hard,
    flawless_wins  = s.flawless_wins  + excluded.flawless_wins,
    updated_at     = now()
  returning * into v_stats;

  v_wins := v_stats.wins_easy + v_stats.wins_medium + v_stats.wins_hard;

  -- Insere só as conquistas ainda não desbloqueadas e devolve os ids novos.
  with earned(achievement_id) as (
    select t.id
    from (values
      ('first_kill',        v_stats.enemies_killed >= 1),
      ('first_loss',        v_stats.deaths >= 1),
      ('first_win',         v_wins >= 1),
      ('first_win_medium',  v_stats.wins_medium >= 1),
      ('first_win_hard',    v_stats.wins_hard >= 1),
      ('flawless_win',      v_stats.flawless_wins >= 1),
      ('kills_100',         v_stats.enemies_killed >= 100),
      ('kills_1000',        v_stats.enemies_killed >= 1000),
      ('wins_10',           v_wins >= 10),
      ('wins_50',           v_wins >= 50)
    ) as t(id, ok)
    where t.ok
  ), ins as (
    insert into public.user_achievements (user_id, achievement_id)
    select v_uid, achievement_id from earned
    on conflict do nothing
    returning achievement_id
  )
  select coalesce(array_agg(achievement_id), '{}'::text[]) into v_new from ins;

  return v_new;
end;
$$;

revoke all on function public.record_game(integer, integer, integer, integer, integer, integer) from public, anon;
grant execute on function public.record_game(integer, integer, integer, integer, integer, integer) to authenticated;