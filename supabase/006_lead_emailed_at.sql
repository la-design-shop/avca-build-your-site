-- Applied to Supabase project avca-booth (tyrsqusxjgqfqelrrmqg) as migration "lead_emailed_at".
-- The hourly scheduled task sends each lead one follow-up email from Zay's Gmail (events@leagueapps.com CC'd)
-- and stamps this column so nobody is emailed twice. The public key still cannot read or update leads.
alter table public.leads add column if not exists emailed_at timestamptz;
comment on column public.leads.emailed_at is 'When the follow-up email went out (set by the hourly scheduled task). Null = not sent yet. Each lead is emailed at most once.';
