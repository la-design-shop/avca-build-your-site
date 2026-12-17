-- Applied to Supabase project avca-booth as migration "lead_logo".
-- The logo a visitor uploads travels with their lead as a small PNG data URL (the app caps it near 200 KB).
alter table public.leads add column if not exists logo text check (char_length(logo) <= 300000);
