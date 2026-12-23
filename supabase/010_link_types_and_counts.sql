-- Link types (sales, event, marketing, shared) label leads and links; simple counts feed the settings page.
-- Counts hold no personal data: a day, what happened, the link type and the sport.
alter table public.leads
  add column source text check (source in ('sales','event','marketing','shared')),
  add column campaign text check (campaign ~ '^[a-z0-9-]{1,40}$');
alter table public.short_links
  add column source text check (source in ('sales','event','marketing','shared')),
  add column opens int not null default 0;

create table public.usage_counts (
  day date not null default (now() at time zone 'America/New_York')::date,
  event text not null check (event in ('built','opened')),
  source text not null default '' check (source in ('','sales','event','marketing','shared')),
  sport text not null check (sport in ('volleyball','baseball','basketball','soccer','lacrosse','hockey')),
  n int not null default 1,
  primary key (day, event, source, sport)
);
alter table public.usage_counts enable row level security;
revoke all on public.usage_counts from anon, authenticated;

-- The sport inside an encoded design (4th value), or null when it can't be read.
create function private.design_sport(design text) returns text language plpgsql immutable set search_path = '' as $$
begin
  return convert_from(decode(rpad(translate(design, '-_', '+/'), ((length(design) + 3) / 4) * 4, '='), 'base64'), 'UTF8')::jsonb ->> 3;
exception when others then return null;
end $$;
revoke all on function private.design_sport(text) from public;

-- Someone reached their finished site.
create function public.count_built(link_source text, link_sport text) returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.usage_counts (event, source, sport) values ('built', coalesce(link_source, ''), link_sport)
    on conflict (day, event, source, sport) do update set n = public.usage_counts.n + 1;
exception when check_violation or not_null_violation then return; -- junk input counts for nothing
end $$;

-- A shared site was opened in a browser (link previews don't run the page, so they aren't counted).
create function public.count_open(link text) returns void language plpgsql security definer set search_path = '' as $$
declare l public.short_links;
begin
  update public.short_links s set opens = s.opens + 1 where s.slug = lower(link) returning * into l;
  if l.slug is null then return; end if;
  insert into public.usage_counts (event, source, sport) values ('opened', coalesce(l.source, ''), private.design_sport(l.design))
    on conflict (day, event, source, sport) do update set n = public.usage_counts.n + 1;
exception when check_violation or not_null_violation then return;
end $$;

-- make_link that also remembers which kind of link the site was built from. The first one to make it wins.
create function public.make_link(design text, club text, link_source text) returns text language plpgsql security definer set search_path = '' as $$
declare found_slug text; is_new boolean;
begin
  is_new := not exists (select 1 from public.short_links l where l.design = make_link.design);
  found_slug := public.make_link(design, club);
  if is_new and link_source in ('sales','event','marketing','shared') then
    update public.short_links l set source = link_source where l.slug = found_slug;
  end if;
  return found_slug;
end $$;

-- Totals for the settings page: {status, rows: [{event, source, sport, recent, total}], campaigns: [{name, recent, total}]}.
-- recent = the last 30 days. Phone "details" rows belong to a lead already counted.
create function public.admin_counts(passcode text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r text; since date := (now() at time zone 'America/New_York')::date - 29;
begin
  r := private.check_passcode(passcode);
  if r <> 'ok' then return jsonb_build_object('status', r); end if;
  return jsonb_build_object('status', 'ok',
    'rows', (select coalesce(jsonb_agg(t), '[]') from (
      select event, source, sport, sum(n) filter (where day >= since) recent, sum(n) total from public.usage_counts group by 1, 2, 3
      union all
      select 'lead', coalesce(l.source, ''), private.design_sport(l.design),
        count(*) filter (where (l.created_at at time zone 'America/New_York')::date >= since), count(*)
      from public.leads l where l.stage is distinct from 'details' group by 1, 2, 3) t),
    'campaigns', (select coalesce(jsonb_agg(c), '[]') from (
      select l.campaign as name, count(*) filter (where (l.created_at at time zone 'America/New_York')::date >= since) recent, count(*) total
      from public.leads l where l.campaign is not null and l.stage is distinct from 'details' group by 1 order by 3 desc limit 20) c));
end $$;

revoke all on function public.count_built(text, text), public.count_open(text), public.make_link(text, text, text), public.admin_counts(text) from public, authenticated;
grant execute on function public.count_built(text, text), public.count_open(text), public.make_link(text, text, text), public.admin_counts(text) to anon;
