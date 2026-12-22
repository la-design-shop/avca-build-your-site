create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- One row of settings the app and the hourly lead task read. Nothing private in it.
create table public.app_settings (
  id int primary key default 1 check (id = 1),
  default_sport text not null default 'volleyball' check (default_sport in ('volleyball','baseball','basketball','soccer','lacrosse','hockey')),
  sports text[] not null default array['volleyball','hockey'] check (cardinality(sports) > 0 and sports <@ array['volleyball','baseball','basketball','soccer','lacrosse','hockey']),
  choose_sport boolean not null default true,
  lead_form boolean not null default true,
  sheet_sync boolean not null default true,
  follow_up_email boolean not null default false,
  email_since timestamptz,
  event_name text not null default '' check (char_length(event_name) <= 60 and event_name !~ '[<>[:cntrl:]]'),
  updated_at timestamptz not null default now(),
  check (default_sport = any(sports)),
  check (not follow_up_email or email_since is not null)
);
insert into public.app_settings (id) values (1);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
grant select on public.app_settings to anon;
create policy "anyone can read settings" on public.app_settings for select to anon using (true);

create table private.admin_auth (
  id int primary key default 1 check (id = 1),
  pass_hash text, setup_hash text,
  fails int not null default 0, locked_until timestamptz
);
insert into private.admin_auth (id) values (1);
alter table private.admin_auth enable row level security;

-- 'ok' | 'wrong' | 'locked' | 'unset'. Ten wrong tries lock it for five minutes.
create function private.check_passcode(p text) returns text language plpgsql security definer set search_path = '' as $$
declare a private.admin_auth;
begin
  select * into a from private.admin_auth where id = 1 for update;
  if a.pass_hash is null then return 'unset'; end if;
  if a.locked_until > now() then return 'locked'; end if;
  if p is not null and char_length(p) <= 72 and extensions.crypt(p, a.pass_hash) = a.pass_hash then
    update private.admin_auth set fails = 0, locked_until = null where id = 1;
    return 'ok';
  end if;
  update private.admin_auth set fails = case when a.fails >= 9 then 0 else a.fails + 1 end,
    locked_until = case when a.fails >= 9 then now() + interval '5 minutes' end where id = 1;
  return 'wrong';
end $$;
revoke all on function private.check_passcode(text) from public;

create function public.admin_sign_in(passcode text) returns text language sql security definer set search_path = '' as $$ select private.check_passcode(passcode) $$;

-- Set the passcode with a one-time setup code. The code stops working once used.
-- New code: update private.admin_auth set setup_hash = encode(extensions.digest('<random code>', 'sha256'), 'hex') where id = 1;
create function public.admin_setup(setup_code text, new_passcode text) returns text language plpgsql security definer set search_path = '' as $$
declare a private.admin_auth;
begin
  select * into a from private.admin_auth where id = 1 for update;
  if a.setup_hash is null or setup_code is null or encode(extensions.digest(setup_code, 'sha256'), 'hex') <> a.setup_hash then return 'bad_code'; end if;
  if new_passcode is null or char_length(new_passcode) < 8 or octet_length(new_passcode) > 72 then return 'too_short'; end if;
  update private.admin_auth set pass_hash = extensions.crypt(new_passcode, extensions.gen_salt('bf', 10)), setup_hash = null, fails = 0, locked_until = null where id = 1;
  return 'ok';
end $$;

create function public.admin_save(passcode text, s jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare r text; list text[];
begin
  r := private.check_passcode(passcode);
  if r <> 'ok' then return r; end if;
  select array_agg(x) into list from jsonb_array_elements_text(s->'sports') x;
  begin
    update public.app_settings set
      default_sport = s->>'default_sport', sports = list,
      choose_sport = (s->>'choose_sport')::boolean, lead_form = (s->>'lead_form')::boolean, sheet_sync = (s->>'sheet_sync')::boolean,
      -- turning email on starts from now, so leads that came in while it was off are never emailed late
      email_since = case when (s->>'follow_up_email')::boolean and not follow_up_email then now() else email_since end,
      follow_up_email = (s->>'follow_up_email')::boolean,
      event_name = btrim(coalesce(s->>'event_name', '')), updated_at = now()
    where id = 1;
  exception when others then return 'invalid';
  end;
  return 'ok';
end $$;
revoke all on function public.admin_sign_in(text), public.admin_setup(text, text), public.admin_save(text, jsonb) from public, authenticated;
grant execute on function public.admin_sign_in(text), public.admin_setup(text, text), public.admin_save(text, jsonb) to anon;
