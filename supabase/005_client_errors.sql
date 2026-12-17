-- Applied to Supabase project avca-booth (tyrsqusxjgqfqelrrmqg) as migration "client_errors".
-- Errors from visitors' phones and the booth kiosk, so live problems show up without a bug report.
-- The public (anon) role may insert only, with every field size-capped; nobody reads through the API.
create table if not exists public.client_errors (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  mode text check (mode in ('booth', 'phone')),
  step text check (char_length(step) <= 20),
  kind text check (kind in ('error', 'rejection', 'crash-reload')),
  message text check (char_length(message) <= 500),
  source text check (char_length(source) <= 300),
  stack text check (char_length(stack) <= 2000),
  page text check (char_length(page) <= 300),
  user_agent text check (char_length(user_agent) <= 400),
  session uuid
);
alter table public.client_errors enable row level security;
revoke all on public.client_errors from anon, authenticated;
grant insert on public.client_errors to anon;
drop policy if exists "anon can insert client errors" on public.client_errors;
create policy "anon can insert client errors" on public.client_errors for insert to anon with check (true);
