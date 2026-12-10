-- Esquema de HUMAN OVERRIDE. Aplicar en un proyecto Supabase nuevo.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Superviviente' check (char_length(display_name) between 1 and 24),
  created_at timestamptz not null default now()
);
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'waiting' check (status in ('waiting','active','won','lost')),
  boss_health integer not null default 1000 check (boss_health between 0 and 1000),
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.match_players (
  match_id uuid not null references public.matches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  is_npc boolean not null default false,
  status text not null default 'alive' check (status in ('alive','down','dead','escaped')),
  damage integer not null default 0 check (damage >= 0),
  revives integer not null default 0 check (revives >= 0),
  deaths integer not null default 0 check (deaths >= 0),
  score integer not null default 0,
  starter_weapon text not null default 'service_pistol' check (starter_weapon in ('service_pistol','rifle')),
  joined_at timestamptz not null default now(),
  primary key(match_id,user_id)
);
create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  match_id uuid not null references public.matches(id) on delete cascade,
  weapon text not null check (weapon in ('rifle')),
  created_at timestamptz not null default now(),
  consumed_at timestamptz,
  unique(user_id,match_id)
);
create table public.game_state (
  match_id uuid primary key references public.matches(id) on delete cascade,
  version bigint not null default 0,
  state jsonb not null,
  updated_at timestamptz not null default now()
);
create index match_players_leaderboard_idx on public.match_players(match_id,score desc);
create index rewards_user_available_idx on public.rewards(user_id,created_at desc) where consumed_at is null;
alter table public.profiles enable row level security;
alter table public.matches enable row level security;
alter table public.match_players enable row level security;
alter table public.rewards enable row level security;
alter table public.game_state enable row level security;
create policy profiles_select_authenticated on public.profiles for select to authenticated using (true);
create policy profiles_insert_self on public.profiles for insert to authenticated with check ((select auth.uid())=id);
create policy profiles_update_self on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
create policy matches_select_authenticated on public.matches for select to authenticated using (true);
create policy match_players_select_authenticated on public.match_players for select to authenticated using (true);
create policy rewards_select_own on public.rewards for select to authenticated using ((select auth.uid())=user_id);
create policy game_state_read_players on public.game_state for select to authenticated using (
  exists (select 1 from public.match_players mp where mp.match_id=game_state.match_id and mp.user_id=(select auth.uid()))
);
grant select on public.profiles, public.matches, public.match_players, public.game_state to authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.rewards to authenticated;
alter publication supabase_realtime add table public.matches, public.match_players, public.game_state;
