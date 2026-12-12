-- Removes everything the local seed created for testing. Production is never seeded
-- (`supabase db push` applies migrations only), so run this only if seed.sql was ever
-- applied to a real project. Review before running; it cannot be undone.
begin;
delete from public.activities where demo;
delete from public.grievances where demo;               -- cascades to updates and media rows
delete from public.staff where user_id in (
  select id from auth.users where email like '%@demo.local');
delete from public.profiles where phone like '9100000%';
delete from auth.users where email like '%@demo.local' or phone like '9100000%';
commit;
-- Storage: delete any objects under grievance-media/ that belonged to demo tickets from the
-- dashboard (Storage → grievance-media). The seed itself uploads none.
