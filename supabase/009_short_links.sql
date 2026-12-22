-- Short share links: /longwood-lancers-k7f2 opens the design stored here. The table itself is closed; the two functions
-- make a link and open one, so nobody can list them.
create table public.short_links (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 48),
  design text not null unique check (design ~ '^[A-Za-z0-9_-]+$' and char_length(design) between 8 and 1500),
  created_at timestamptz not null default now()
);
alter table public.short_links enable row level security;
revoke all on public.short_links from anon, authenticated;

-- The same design always gets the same link. Returns null when the design isn't acceptable.
create function public.make_link(design text, club text) returns text language plpgsql security definer set search_path = '' as $$
declare
  abc constant text := '23456789abcdefghjkmnpqrstuvwxyz'; -- no 0/o, 1/i/l
  base text; code text; found_slug text;
begin
  if design is null or design !~ '^[A-Za-z0-9_-]+$' or char_length(design) not between 8 and 1500 then return null; end if;
  select l.slug into found_slug from public.short_links l where l.design = make_link.design;
  if found_slug is not null then return found_slug; end if;
  base := btrim(left(btrim(regexp_replace(lower(coalesce(club, '')), '[^a-z0-9]+', '-', 'g'), '-'), 32), '-');
  if base = '' then base := 'club'; end if;
  for i in 1..8 loop
    select string_agg(substr(abc, 1 + get_byte(r.b, n) % 31, 1), '') into code
      from (select extensions.gen_random_bytes(4) b) r, generate_series(0, 3) n;
    insert into public.short_links (slug, design) values (base || '-' || code, make_link.design)
      on conflict do nothing returning slug into found_slug;
    if found_slug is null then -- another tab made this one first, or the code was taken
      select l.slug into found_slug from public.short_links l where l.design = make_link.design;
    end if;
    if found_slug is not null then return found_slug; end if;
  end loop;
  return null;
end $$;

create function public.open_link(link text) returns text language sql stable security definer set search_path = '' as $$
  select l.design from public.short_links l where l.slug = lower(link)
$$;
revoke all on function public.make_link(text, text), public.open_link(text) from public, authenticated;
grant execute on function public.make_link(text, text), public.open_link(text) to anon;
