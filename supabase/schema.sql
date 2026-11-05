-- Reviewed development schema. D1 remains the active application backend.
begin;
create table public.opportunities (
 id text primary key, category integer not null check(category between 1 and 10),
 country text not null, funding text not null, route text not null,
 deadline date, details jsonb not null, version integer not null default 1 check(version > 0),
 check(details->>'id' = id)
);
create index listing_filter on public.opportunities(category,country,funding);
create index listing_deadline on public.opportunities(deadline);
create table public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 age integer check(age between 16 and 120), level text,
 interests integer[] not null default '{}' check(interests <@ array[1,2,3,4,5,6,7,8,9,10])
);
create table public.saved (
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 opportunity_id text not null references public.opportunities(id) on delete cascade,
 reminder date, created timestamptz not null default now(), primary key(user_id,opportunity_id)
);
create table public.editors (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.catalogue_imports (id text primary key);
alter table public.opportunities enable row level security;
alter table public.profiles enable row level security;
alter table public.saved enable row level security;
alter table public.editors enable row level security;
alter table public.catalogue_imports enable row level security;
revoke all on public.opportunities,public.profiles,public.saved,public.editors,public.catalogue_imports from anon,authenticated;
grant select on public.opportunities to anon,authenticated;
grant insert,update,delete on public.opportunities to authenticated;
grant select,insert,update,delete on public.profiles,public.saved to authenticated;
grant select on public.editors to authenticated;
create policy catalogue_read on public.opportunities for select to anon,authenticated using (true);
create policy editor_read_own on public.editors for select to authenticated using ((select auth.uid()) = user_id);
create policy catalogue_insert on public.opportunities for insert to authenticated with check (exists(select 1 from public.editors where user_id=(select auth.uid())));
create policy catalogue_update on public.opportunities for update to authenticated using (exists(select 1 from public.editors where user_id=(select auth.uid()))) with check (exists(select 1 from public.editors where user_id=(select auth.uid())));
create policy catalogue_delete on public.opportunities for delete to authenticated using (exists(select 1 from public.editors where user_id=(select auth.uid())));
create policy profile_read on public.profiles for select to authenticated using ((select auth.uid())=user_id);
create policy profile_insert on public.profiles for insert to authenticated with check ((select auth.uid())=user_id);
create policy profile_update on public.profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy profile_delete on public.profiles for delete to authenticated using ((select auth.uid())=user_id);
create policy saved_read on public.saved for select to authenticated using ((select auth.uid())=user_id);
create policy saved_insert on public.saved for insert to authenticated with check ((select auth.uid())=user_id);
create policy saved_update on public.saved for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy saved_delete on public.saved for delete to authenticated using ((select auth.uid())=user_id);
commit;
