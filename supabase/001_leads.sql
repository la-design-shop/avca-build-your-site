-- Applied to Supabase project avca-booth (tyrsqusxjgqfqelrrmqg) as migration "leads_insert_only".
-- Booth leads. The public (anon) role may insert only; nobody reads through the API.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null unique,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  club text not null check (char_length(club) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  platform text check (char_length(platform) <= 40),
  wants_demo boolean not null default false,
  mode text check (mode in ('booth', 'phone')),
  design text check (char_length(design) <= 2000),
  user_agent text check (char_length(user_agent) <= 400)
);
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant insert on public.leads to anon;
drop policy if exists "anon can insert leads" on public.leads;
create policy "anon can insert leads" on public.leads for insert to anon with check (true);
