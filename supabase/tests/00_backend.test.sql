-- Thanika Stop · backend tests (§9.7). Run: pnpm db:test
begin;
create extension if not exists pgtap with schema extensions;
select plan(48);

-- helpers ---------------------------------------------------------------
create or replace function pg_temp.as_user(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
-- password-only session (no second factor)
create or replace function pg_temp.as_user_aal1(p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create or replace function pg_temp.as_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  perform set_config('role', 'anon', true);
end $$;
create or replace function pg_temp.as_admin() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'postgres', true);
end $$;

-- fixtures (fresh users so tests don't depend on demo rows)
insert into auth.users (id, aud, role, phone) values
  ('a0000000-0000-0000-0000-00000000000a', 'authenticated', 'authenticated', '910000000101'),
  ('b0000000-0000-0000-0000-00000000000b', 'authenticated', 'authenticated', '910000000102'),
  ('c0000000-0000-0000-0000-00000000000c', 'authenticated', 'authenticated', null),
  ('d0000000-0000-0000-0000-00000000000d', 'authenticated', 'authenticated', null),
  ('e0000000-0000-0000-0000-00000000000e', 'authenticated', 'authenticated', null);
insert into public.staff (user_id, role, display_name, area_ids) values
  ('c0000000-0000-0000-0000-00000000000c', 'coordinator', 'Test Coordinator', '{1}'),
  ('d0000000-0000-0000-0000-00000000000d', 'volunteer', 'Test Volunteer', '{}'),
  ('e0000000-0000-0000-0000-00000000000e', 'super_admin', 'Test Admin', '{}');

create temp table t_ids (k text primary key, id uuid, ticket text);
grant all on t_ids to authenticated, anon;

-- 4. submit_grievance creates a ticket, a "received" update and a due date
select pg_temp.as_user('a0000000-0000-0000-0000-00000000000a');
insert into t_ids select 'a1', s.id, s.ticket_no from public.submit_grievance(
  (select id from public.categories where slug = 'water'), 1, 'Test street', null, null, null,
  'Test water problem', 'No water supply in the test street for days.', 'normal', 'Citizen A', '919000000101', 'ta', true) s;
select matches((select ticket from t_ids where k = 'a1'), '^KLT-\d{4}-\d{6}$', 'ticket number format KLT-YYYY-NNNNNN');
select is((select count(*)::int from public.grievance_updates where grievance_id = (select id from t_ids where k = 'a1') and status = 'received'), 1, 'a received update is created');
select isnt((select due_at from public.grievances where id = (select id from t_ids where k = 'a1')), null, 'due date is set');
select ok((select due_at between now() + interval '71 hours' and now() + interval '73 hours' from public.grievances where id = (select id from t_ids where k = 'a1')), 'due date follows the category SLA (72h)');
select throws_ok($$ select * from public.submit_grievance(1, 1, 'Street', null, null, null, 'Title here', 'Long enough description', 'normal', 'A', '919000000101', 'ta', false) $$, 'P0001', 'consent_required', 'consent is required');

-- 1. anonymous user cannot read any grievance, update, or media
select pg_temp.as_anon();
select is((select count(*)::int from public.grievances), 0, 'anon reads no grievances');
select is((select count(*)::int from public.grievance_updates), 0, 'anon reads no updates');
select is((select count(*)::int from public.media), 0, 'anon reads no media');
select throws_ok($$ select * from public.submit_grievance(1, 1, 'Street', null, null, null, 'Title here', 'Long enough description', 'normal', 'A', '919000000101', 'ta', true) $$, '42501', null, 'anon cannot call submit_grievance');

-- 2. citizen B cannot read citizen A's grievance, updates or media
select pg_temp.as_admin();
insert into public.media (grievance_id, kind, path, uploaded_by)
values ((select id from t_ids where k = 'a1'), 'citizen_photo', 'a0000000-0000-0000-0000-00000000000a/x/y.jpg', 'a0000000-0000-0000-0000-00000000000a');
select pg_temp.as_user('b0000000-0000-0000-0000-00000000000b');
select is((select count(*)::int from public.grievances where id = (select id from t_ids where k = 'a1')), 0, 'B cannot read A''s grievance');
select is((select count(*)::int from public.grievance_updates where grievance_id = (select id from t_ids where k = 'a1')), 0, 'B cannot read A''s updates');
select is((select count(*)::int from public.media where grievance_id = (select id from t_ids where k = 'a1')), 0, 'B cannot read A''s media');
select is((select count(*)::int from public.get_public_timeline((select id from t_ids where k = 'a1'))), 0, 'B gets an empty timeline for A''s ticket');
select pg_temp.as_user('a0000000-0000-0000-0000-00000000000a');
select is((select count(*)::int from public.grievances where id = (select id from t_ids where k = 'a1')), 1, 'A reads own grievance');
select is((select count(*)::int from public.media where grievance_id = (select id from t_ids where k = 'a1')), 1, 'A reads own media');

-- 3. citizen cannot update status, assigned_to or due_at directly (no rows change)
update public.grievances set status = 'resolved' where id = (select id from t_ids where k = 'a1');
update public.grievances set assigned_to = 'a0000000-0000-0000-0000-00000000000a' where id = (select id from t_ids where k = 'a1');
update public.grievances set due_at = now() + interval '1 year' where id = (select id from t_ids where k = 'a1');
select pg_temp.as_admin();
select is((select status::text from public.grievances where id = (select id from t_ids where k = 'a1')), 'received', 'citizen update of status has no effect');
select is((select assigned_to from public.grievances where id = (select id from t_ids where k = 'a1')), null, 'citizen update of assigned_to has no effect');
select ok((select due_at < now() + interval '4 days' from public.grievances where id = (select id from t_ids where k = 'a1')), 'citizen update of due_at has no effect');
select pg_temp.as_user('a0000000-0000-0000-0000-00000000000a');
select throws_ok($$ insert into public.grievances (citizen_id, category_id, area_id, street, title, description, consent_at) values (auth.uid(), 1, 1, 'Street', 'Direct insert', 'Direct insert attempt', now()) $$, '42501', null, 'citizen cannot insert into grievances directly');

-- 5. 6th submission in 24h raises rate_limited
select public.submit_grievance(1, 1, 'Street two', null, null, null, 'Second issue', 'Second description text', 'normal', 'Citizen A', '919000000101', 'ta', true);
select public.submit_grievance(1, 1, 'Street three', null, null, null, 'Third issue', 'Third description text', 'normal', 'Citizen A', '919000000101', 'ta', true);
select public.submit_grievance(1, 1, 'Street four', null, null, null, 'Fourth issue', 'Fourth description text', 'normal', 'Citizen A', '919000000101', 'ta', true);
select public.submit_grievance(1, 1, 'Street five', null, null, null, 'Fifth issue', 'Fifth description text', 'normal', 'Citizen A', '919000000101', 'ta', true);
select throws_ok($$ select * from public.submit_grievance(1, 1, 'Street six', null, null, null, 'Sixth issue', 'Sixth description text', 'normal', 'Citizen A', '919000000101', 'ta', true) $$, 'P0001', 'rate_limited', '6th submission in 24h is rate limited');

-- B submits in area 2 (outside the coordinator's areas)
select pg_temp.as_user('b0000000-0000-0000-0000-00000000000b');
insert into t_ids select 'b1', s.id, s.ticket_no from public.submit_grievance(
  (select id from public.categories where slug = 'roads'), 2, 'Other street', null, null, null,
  'Pothole test issue', 'Big pothole in the other street.', 'normal', 'Citizen B', '919000000102', 'en', true) s;

-- 6. coordinator sees only their areas; volunteer only assigned tickets
select pg_temp.as_user('c0000000-0000-0000-0000-00000000000c');
select is((select count(*)::int from public.grievances where id = (select id from t_ids where k = 'a1')), 1, 'coordinator sees a ticket in their area');
select is((select count(*)::int from public.grievances where id = (select id from t_ids where k = 'b1')), 0, 'coordinator does not see a ticket outside their areas');
select is((select bool_and(area_id = 1) from public.grievances), true, 'coordinator sees only area 1');
select public.staff_assign((select id from t_ids where k = 'a1'), 'd0000000-0000-0000-0000-00000000000d');
select pg_temp.as_user('d0000000-0000-0000-0000-00000000000d');
select is((select count(*)::int from public.grievances), 1, 'volunteer sees only the ticket assigned to them');
select throws_ok($$ select public.staff_set_status((select id from t_ids where k = 'a1'), 'in_progress', '', null) $$, 'P0001', 'public_note_required', 'status change requires a public Tamil note');
select public.staff_set_status((select id from t_ids where k = 'a1'), 'resolved', 'சரிசெய்யப்பட்டது', 'Fixed');

-- 8. internal (non-public) updates are invisible to citizens
select public.staff_add_note((select id from t_ids where k = 'a1'), 'internal only');
select pg_temp.as_user('a0000000-0000-0000-0000-00000000000a');
select is((select count(*)::int from public.grievance_updates where grievance_id = (select id from t_ids where k = 'a1') and not is_public), 0, 'citizen cannot see internal notes');
select ok((select bool_and(note_ta <> 'internal only') from public.get_public_timeline((select id from t_ids where k = 'a1'))), 'internal note not in public timeline');
select is((select staff_first_name from public.get_public_timeline((select id from t_ids where k = 'a1')) where status = 'resolved'), 'Test', 'timeline shows staff first name only');

-- 7. rate_grievance works once, only when resolved
select throws_ok($$ select public.rate_grievance((select ticket from t_ids where k = 'b1'), '919000000102', 5, null) $$, 'P0001', 'not_allowed', 'cannot rate someone else''s / unresolved ticket');
select lives_ok($$ select public.rate_grievance((select ticket from t_ids where k = 'a1'), '919000000101', 4, 'good') $$, 'can rate a resolved ticket');
select throws_ok($$ select public.rate_grievance((select ticket from t_ids where k = 'a1'), '919000000101', 5, 'again') $$, 'P0001', 'not_allowed', 'cannot rate twice');

-- tracking needs ticket AND matching mobile (works for anon from any device)
select pg_temp.as_anon();
select isnt(public.track_grievance((select ticket from t_ids where k = 'a1'), '919000000101'), null, 'track works with ticket + matching mobile');
select is(public.track_grievance((select ticket from t_ids where k = 'a1'), '919000000102'), null, 'track fails with a different mobile');
select ok(public.track_grievance((select ticket from t_ids where k = 'a1'), '919000000101')::text !~ '(919000000101|internal only|Citizen A)', 'tracking result has no phone, name or internal notes');
select throws_ok($$ select public.rate_grievance((select ticket from t_ids where k = 'b1'), '919000000101', 5, null) $$, 'P0001', 'not_allowed', 'cannot rate with the wrong mobile');

-- 9. get_public_stats() returns no personal fields
select pg_temp.as_anon();
select ok(public.get_public_stats()::text !~* '"(phone|full_name|citizen_id|street|landmark|description|feedback|title|lat|lng)"\s*:' and public.get_public_stats()::text !~ '9190000001', 'public stats contain no personal fields');

-- admin panel: MFA required for staff powers; phone hidden from plain SELECT; audited phone search
select pg_temp.as_user_aal1('e0000000-0000-0000-0000-00000000000e');
select is((select count(*)::int from public.grievances where id = (select id from t_ids where k = 'b1')), 0, 'super_admin without MFA (aal1) sees no grievances');
select throws_ok($$ select public.staff_add_note((select id from t_ids where k = 'b1'), 'x note') $$, 'P0001', 'not_allowed', 'staff RPCs refuse an aal1 session');
select pg_temp.as_user('e0000000-0000-0000-0000-00000000000e');
select is((select count(*)::int from public.grievances where id = (select id from t_ids where k = 'b1')), 1, 'super_admin with MFA sees every grievance');
select throws_ok($$ select citizen_phone from public.grievances limit 1 $$, '42501', null, 'citizen_phone cannot be read with a plain SELECT');
select is((select count(*)::int from public.staff_find_by_phone('9000000102')), 1, 'staff can search by 10-digit mobile');
select isnt(public.staff_weekly_summary(), null, 'weekly summary works for staff');
select pg_temp.as_user('b0000000-0000-0000-0000-00000000000b');
select is(public.staff_weekly_summary(), null, 'weekly summary is null for citizens');

-- notifications plumbing: only the database itself may call Edge Functions; jobs are scheduled
select pg_temp.as_user('e0000000-0000-0000-0000-00000000000e');
select throws_ok($$ select public.call_edge('retention') $$, '42501', null, 'staff cannot call call_edge() directly');
select pg_temp.as_admin();
select is((select count(*)::int from cron.job where jobname in ('sla-reminders', 'retention')), 2, 'SLA and retention jobs are scheduled');
select lives_ok($$ select public.call_edge('retention') $$, 'call_edge is a no-op until Vault secrets are set');

-- hardening
select is((select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity), 0, 'every public table has RLS enabled');
select ok(not has_table_privilege('anon', 'public.grievances', 'TRUNCATE') and not has_table_privilege('authenticated', 'public.staff', 'TRUNCATE'), 'API roles cannot TRUNCATE');

select * from finish();
rollback;
