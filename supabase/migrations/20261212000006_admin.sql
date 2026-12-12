-- Thanika Stop · admin panel support
-- 1. Staff powers need a second factor: a password-only session (aal1) is treated as non-staff.
-- 2. Citizens' phone numbers are never readable by a plain SELECT; staff see them only through
--    the audited staff_reveal_phone() / staff_find_by_phone() functions.
-- 3. Helpers for the inbox (phone search) and the weekly summary card.

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
     and exists (select 1 from staff where user_id = auth.uid() and active);
$$;

create or replace function public.staff_role_of() returns public.staff_role
language sql stable security definer set search_path = public as $$
  select role from staff
   where user_id = auth.uid() and active and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$$;

------------------------------------------------------------------ hide citizen_phone from SELECT
revoke select on public.grievances from anon, authenticated;
grant select (
  id, ticket_no, citizen_id, category_id, area_id, street, landmark, lat, lng, title, description,
  urgency, status, assigned_to, duplicate_of, due_at, resolved_at, closed_at, reopened_count,
  rating, feedback, lang, consent_at, anonymised_at, demo, created_at, updated_at, citizen_name
) on public.grievances to anon, authenticated;

------------------------------------------------------------------ search by phone (audited)
create or replace function public.staff_find_by_phone(p_phone text)
returns setof uuid language plpgsql security definer set search_path = public as $$
declare v text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
begin
  if not public.is_staff() then raise exception 'not_allowed'; end if;
  if char_length(v) = 10 then v := '91' || v; end if;
  if v !~ '^91[0-9]{10}$' then return; end if;
  insert into audit_log (actor, action, entity) values (auth.uid(), 'search_phone', 'grievance');
  return query
    select g.id from grievances g where g.citizen_phone = v and public.can_see_grievance(g);
end $$;

------------------------------------------------------------------ weekly summary (scoped to the caller)
create or replace function public.staff_weekly_summary()
returns jsonb language sql stable security definer set search_path = public as $$
  select case when not public.is_staff() then null else jsonb_build_object(
    'received', (select count(*) from grievances g where g.created_at > now() - interval '7 days' and public.can_see_grievance(g)),
    'resolved', (select count(*) from grievances g where g.resolved_at > now() - interval '7 days' and public.can_see_grievance(g)),
    'overdue',  (select count(*) from grievances g where g.status in ('received','assigned','in_progress')
                   and g.due_at < now() and g.duplicate_of is null and public.can_see_grievance(g)),
    'open',     (select count(*) from grievances g where g.status in ('received','assigned','in_progress')
                   and g.duplicate_of is null and public.can_see_grievance(g)),
    'avg_rating', (select round(avg(rating)::numeric, 1) from grievances g
                    where g.rating is not null and g.updated_at > now() - interval '30 days' and public.can_see_grievance(g))
  ) end;
$$;

revoke execute on function public.staff_find_by_phone(text), public.staff_weekly_summary() from public, anon;
grant execute on function public.staff_find_by_phone(text), public.staff_weekly_summary() to authenticated;

------------------------------------------------------------------ audit staff handling of public requests
create trigger trg_audit_volunteers after update or delete on public.volunteers
for each row execute function public.audit_row('id');
create trigger trg_audit_appointments after update or delete on public.appointments
for each row execute function public.audit_row('id');
create trigger trg_audit_data_requests after update or delete on public.data_requests
for each row execute function public.audit_row('id');
