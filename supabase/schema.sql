-- Winter's Spelling — Supabase Database Schema
-- Run this once in the Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)

create table if not exists public.player_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row-Level Security so each player can only access their own state
alter table public.player_states enable row level security;

drop policy if exists "Users can read their own player state" on public.player_states;
create policy "Users can read their own player state"
  on public.player_states
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own player state" on public.player_states;
create policy "Users can insert their own player state"
  on public.player_states
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own player state" on public.player_states;
create policy "Users can update their own player state"
  on public.player_states
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own player state" on public.player_states;
create policy "Users can delete their own player state"
  on public.player_states
  for delete
  using (auth.uid() = user_id);
