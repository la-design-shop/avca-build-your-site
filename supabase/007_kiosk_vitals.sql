-- Kiosk self-reports: hardware ('health'), repeated screen freezes ('jank'), high page memory ('memory').
alter table public.client_errors drop constraint if exists client_errors_kind_check;
alter table public.client_errors add constraint client_errors_kind_check
  check (kind in ('error', 'rejection', 'crash-reload', 'health', 'jank', 'memory'));
