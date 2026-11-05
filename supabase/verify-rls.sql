-- Database-policy tests with disposable identities, all rolled back.
-- This exercises PostgreSQL roles and auth.uid(), not Auth token issuance.
begin;
insert into auth.users(id) values
 ('10000000-0000-4000-8000-000000000001'),
 ('10000000-0000-4000-8000-000000000002'),
 ('10000000-0000-4000-8000-000000000003');
insert into public.editors values ('10000000-0000-4000-8000-000000000003');
set local role anon;
do $$ declare affected integer; begin
 if (select count(*) from public.opportunities) <> 14 then raise exception 'Anonymous catalogue failed'; end if;
 begin perform * from public.profiles; raise exception 'Anonymous profile exposure'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
insert into public.profiles(user_id,age) values(auth.uid(),23);
insert into public.saved(user_id,opportunity_id) select auth.uid(),id from public.opportunities order by id limit 1;
do $$ declare affected integer; begin
 if (select count(*) from public.profiles) <> 1 then raise exception 'A profile read failed'; end if;
 if (select count(*) from public.saved) <> 1 then raise exception 'A saved read failed'; end if;
 begin insert into public.editors values(auth.uid()); raise exception 'Self promotion permitted'; exception when insufficient_privilege then null; end;
 begin insert into public.profiles(user_id) values('10000000-0000-4000-8000-000000000002'); raise exception 'Cross-user insert permitted'; exception when insufficient_privilege then null; end;
 update public.opportunities set version=version+1; get diagnostics affected = row_count; if affected > 0 then raise exception 'Noneditor update permitted'; end if;
end $$;
update public.saved set reminder='2026-12-01' where user_id=auth.uid();
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
do $$ declare affected integer; begin
 if exists(select 1 from public.profiles) or exists(select 1 from public.saved) then raise exception 'B can read A'; end if;
 update public.profiles set age=30; get diagnostics affected = row_count; if affected > 0 then raise exception 'B can change A'; end if;
 delete from public.saved; get diagnostics affected = row_count; if affected > 0 then raise exception 'B can delete A'; end if;
end $$;
insert into public.profiles(user_id,age) values(auth.uid(),24);
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
do $$ declare affected integer; begin
 if exists(select 1 from public.profiles) then raise exception 'Editor can read private profiles'; end if;
 update public.opportunities set version=version+1; get diagnostics affected = row_count; if affected <> 14 then raise exception 'Editor update denied'; end if;
end $$;
reset role;
select 'PASS: anonymous, User A, User B and editor database-policy checks. Transaction will roll back.' as result;
rollback;
