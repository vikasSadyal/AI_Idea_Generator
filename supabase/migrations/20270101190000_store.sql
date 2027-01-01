-- Where the live site keeps messages, customers, payments, settings, errors and the anonymous activity counts.
-- Only the website's server (the secret key) can read or change them. Visitors and users get nothing.
-- Safe to run more than once: it doesn't delete anything.

-- "desk" holds messages, customers, payments and settings. "errors" holds the Health page's list.
create table if not exists public.site_store (
  name text primary key check (name in ('desk', 'errors')),
  data jsonb not null,
  version bigint not null default 1, -- goes up with each change, so two changes at once can't overwrite each other
  updated_at timestamptz not null default now()
);
create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  day date not null,
  event jsonb not null check (jsonb_typeof(event) = 'object' and octet_length(event::text) < 2000)
);
create index if not exists site_events_day on public.site_events (day, id);

-- With row level security on and no policies, the public keys can't see a single row.
alter table public.site_store enable row level security;
alter table public.site_events enable row level security;
revoke all on public.site_store, public.site_events from public, anon, authenticated;
grant select, insert, update on public.site_store to service_role;
grant select, insert, delete on public.site_events to service_role;

-- Saves one action. At most 20,000 a day, so nobody can fill the database.
create or replace function public.site_add_event(on_day date, what jsonb) returns void language sql security invoker set search_path = '' as $$
  insert into public.site_events (day, event) select on_day, what where (select count(*) from public.site_events e where e.day = on_day) < 20000
$$;
-- The newest 50,000 actions of some days, oldest first.
create or replace function public.site_read_events(from_day date, to_day date) returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(e.event order by e.id), '[]'::jsonb) from (select id, event from public.site_events where day between from_day and to_day order by id desc limit 50000) e
$$;
revoke all on function public.site_add_event(date, jsonb), public.site_read_events(date, date) from public, anon, authenticated;
grant execute on function public.site_add_event(date, jsonb), public.site_read_events(date, date) to service_role;

notify pgrst, 'reload schema'; -- so the website sees the new tables at once
