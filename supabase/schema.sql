-- RÍO VIVO: esquema para un proyecto Supabase nuevo.
-- En el proyecto actual se aplicó como migración adicional; las tablas del juego anterior no son usadas.
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default 'Brigadista' check (char_length(display_name) between 1 and 24),
 created_at timestamptz not null default now()
);
create table public.relief_missions (
 id uuid primary key default gen_random_uuid(),
 status text not null default 'active' check (status in ('active','won','partial')),
 started_at timestamptz not null default now(),
 ended_at timestamptz
);
create table public.relief_players (
 mission_id uuid not null references public.relief_missions(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 score integer not null default 0 check (score >= 0),
 rescued integer not null default 0 check (rescued >= 0),
 delivered integer not null default 0 check (delivered >= 0),
 joined_at timestamptz not null default now(),
 primary key(mission_id,user_id)
);
create table public.relief_state (
 mission_id uuid primary key references public.relief_missions(id) on delete cascade,
 version bigint not null default 0,
 state jsonb not null,
 updated_at timestamptz not null default now()
);
create table public.relief_rewards (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 mission_id uuid not null references public.relief_missions(id) on delete cascade,
 reward text not null check (reward='reinforced_boat'),
 created_at timestamptz not null default now(),
 consumed_at timestamptz,
 unique(user_id,mission_id)
);
create index relief_players_ranking_idx on public.relief_players(mission_id,score desc);
create index relief_rewards_available_idx on public.relief_rewards(user_id,created_at) where consumed_at is null;
alter table public.profiles enable row level security;
alter table public.relief_missions enable row level security;
alter table public.relief_players enable row level security;
alter table public.relief_state enable row level security;
alter table public.relief_rewards enable row level security;
create policy profiles_read on public.profiles for select to authenticated using (true);
create policy profiles_insert_self on public.profiles for insert to authenticated with check ((select auth.uid())=id);
create policy profiles_update_self on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
create policy relief_missions_read on public.relief_missions for select to authenticated using (true);
create policy relief_players_read on public.relief_players for select to authenticated using (true);
create policy relief_state_read on public.relief_state for select to authenticated using (
 exists (select 1 from public.relief_players p where p.mission_id=relief_state.mission_id and p.user_id=(select auth.uid()))
);
create policy relief_rewards_read_own on public.relief_rewards for select to authenticated using ((select auth.uid())=user_id);
grant select on public.profiles,public.relief_missions,public.relief_players,public.relief_state,public.relief_rewards to authenticated;
grant insert,update on public.profiles to authenticated;
alter publication supabase_realtime add table public.relief_state,public.relief_players;
