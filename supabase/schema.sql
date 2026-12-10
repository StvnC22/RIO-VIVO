create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text not null default 'Superviviente', created_at timestamptz not null default now());
create table if not exists public.matches (id uuid primary key default gen_random_uuid(), status text not null default 'waiting' check (status in ('waiting','active','won','lost')), created_at timestamptz not null default now(), ended_at timestamptz);
create table if not exists public.match_players (match_id uuid references public.matches(id) on delete cascade, user_id uuid references auth.users(id) on delete cascade, damage integer not null default 0 check (damage >= 0), revives integer not null default 0 check (revives >= 0), deaths integer not null default 0 check (deaths >= 0), score integer not null default 0, primary key(match_id,user_id));
create table if not exists public.rewards (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, match_id uuid not null references public.matches(id), weapon text not null, consumed_at timestamptz, unique(user_id,match_id));
alter table public.profiles enable row level security;
alter table public.matches enable row level security;
alter table public.match_players enable row level security;
alter table public.rewards enable row level security;
create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid())=id);
create policy "read own scores" on public.match_players for select to authenticated using ((select auth.uid())=user_id);
create policy "read own rewards" on public.rewards for select to authenticated using ((select auth.uid())=user_id);
-- Las escrituras de puntuación y recompensas se reservarán para un servidor autoritativo.
