-- Applied to Supabase project avca-booth as migration "lead_questions".
-- Booth and phone lead questions, the phone's two-step form (contact, then details linked by lead_ref),
-- and synced_at, set by the job that copies leads into the Google Sheet.
alter table public.leads
  add column if not exists role text check (char_length(role) <= 40),
  add column if not exists club_size text check (char_length(club_size) <= 40),
  add column if not exists website_today text check (char_length(website_today) <= 40),
  add column if not exists timing text check (char_length(timing) <= 40),
  add column if not exists stage text check (stage in ('full', 'contact', 'details')),
  add column if not exists lead_ref uuid,
  add column if not exists synced_at timestamptz;
