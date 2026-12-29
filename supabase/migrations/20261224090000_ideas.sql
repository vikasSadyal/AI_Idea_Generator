-- One row for each saved idea. People can only see and change their own.
create table public.ideas (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 300),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 500000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.ideas enable row level security;

create policy "See your own ideas" on public.ideas for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add your own ideas" on public.ideas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change your own ideas" on public.ideas for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete your own ideas" on public.ideas for delete to authenticated using ((select auth.uid()) = user_id);

-- Visitors who are not logged in get nothing at all.
revoke all on public.ideas from anon, authenticated;
grant select, insert, update, delete on public.ideas to authenticated;
