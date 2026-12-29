-- For the admin pages: small, limited reads, so a big table never has to be sent whole.
-- Only the secret key (service_role) can run these. Visitors and users can't.
alter table public.ideas add column if not exists title text generated always as (left(data->>'title', 300)) stored;
alter table public.ideas add column if not exists status text generated always as (left(data->>'status', 40)) stored;
create index if not exists ideas_newest on public.ideas (updated_at desc);
grant select on public.ideas to service_role;

-- How much of the free plan is used, and a few totals.
create or replace function public.admin_usage() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'database', pg_catalog.pg_database_size(pg_catalog.current_database()),
    'files', coalesce((select sum((o.metadata->>'size')::bigint) from storage.objects o), 0),
    'accounts', (select count(*) from auth.users),
    'month', (select count(*) from auth.users u where u.last_sign_in_at >= date_trunc('month', now())),
    'ideas', (select count(*) from public.ideas),
    'week', (select count(*) from public.ideas i where i.updated_at >= now() - interval '7 days'))
$$;

-- One page of ideas, newest first. Never more than 100 rows.
create or replace function public.admin_ideas(find text, person uuid, skip int, take int) returns jsonb language sql stable security definer set search_path = '' as $$
  with matches as (
    select i.user_id, i.id, i.title, i.status, i.updated_at, u.email from public.ideas i join auth.users u on u.id = i.user_id
    where (person is null or i.user_id = person) and (find = '' or strpos(lower(coalesce(i.title, '') || ' ' || coalesce(u.email, '')), lower(find)) > 0)),
  page as (select * from matches order by updated_at desc, user_id, id limit least(greatest(take, 1), 100) offset greatest(skip, 0))
  select jsonb_build_object('total', (select count(*) from matches), 'rows', coalesce((select jsonb_agg(jsonb_build_object(
    'user', p.user_id, 'id', p.id, 'title', p.title, 'status', p.status, 'at', p.updated_at, 'email', p.email,
    'score', (select i.data->'evidence'->'score' from public.ideas i where i.user_id = p.user_id and i.id = p.id)) order by p.updated_at desc, p.user_id, p.id) from page p), '[]'::jsonb))
$$;

-- One page of login accounts, newest login first. Never more than 100 rows.
create or replace function public.admin_accounts(find text, skip int, take int) returns jsonb language sql stable security definer set search_path = '' as $$
  with matches as (
    select u.id, u.email, u.raw_user_meta_data->>'full_name' as name, u.created_at, u.last_sign_in_at from auth.users u
    where find = '' or strpos(lower(coalesce(u.email, '') || ' ' || coalesce(u.raw_user_meta_data->>'full_name', '')), lower(find)) > 0),
  page as (select * from matches order by last_sign_in_at desc nulls last, id limit least(greatest(take, 1), 100) offset greatest(skip, 0))
  select jsonb_build_object('total', (select count(*) from matches), 'rows', coalesce((select jsonb_agg(jsonb_build_object(
    'id', p.id, 'email', p.email, 'name', p.name, 'since', p.created_at, 'last', p.last_sign_in_at,
    'ideas', (select count(*) from public.ideas i where i.user_id = p.id)) order by p.last_sign_in_at desc nulls last, p.id) from page p), '[]'::jsonb))
$$;

revoke all on function public.admin_usage(), public.admin_ideas(text, uuid, int, int), public.admin_accounts(text, int, int) from public, anon, authenticated;
grant execute on function public.admin_usage(), public.admin_ideas(text, uuid, int, int), public.admin_accounts(text, int, int) to service_role;
