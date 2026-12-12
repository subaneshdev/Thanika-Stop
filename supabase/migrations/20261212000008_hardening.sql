-- Thanika Stop · defence in depth on top of RLS
-- TRUNCATE ignores RLS, so API roles must not hold it; neither role needs TRIGGER or REFERENCES.
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;

-- Tables the public never writes (inserts happen through RPCs or staff sessions only).
revoke insert, update, delete on public.activities, public.areas, public.categories,
  public.civic_contacts, public.profiles, public.site_content, public.site_settings,
  public.staff, public.subscribers, public.audit_log from anon;

-- Trigger functions are not meant to be called directly.
revoke execute on function public.notify_public_update(), public.notify_new_grievance(),
  public.audit_row(), public.grievance_before(), public.grievance_after() from public, anon, authenticated;

-- Keep the same defaults for tables added later.
alter default privileges in schema public revoke truncate, trigger, references on tables from anon, authenticated;
