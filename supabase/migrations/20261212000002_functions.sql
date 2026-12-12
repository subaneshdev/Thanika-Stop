-- Thanika Stop · helpers, triggers and RPCs (§9.2, §9.3)

------------------------------------------------------------------ helpers
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff where user_id = auth.uid() and active);
$$;

create or replace function public.staff_role_of() returns public.staff_role
language sql stable security definer set search_path = public as $$
  select role from staff where user_id = auth.uid() and active;
$$;

create or replace function public.can_see_grievance(g public.grievances) returns boolean
language sql stable security definer set search_path = public as $$
  select case public.staff_role_of()
    when 'super_admin' then true
    when 'coordinator' then exists (select 1 from staff s where s.user_id = auth.uid() and g.area_id = any (s.area_ids))
    when 'volunteer'   then g.assigned_to = auth.uid()
    else false end;
$$;

create or replace function public.can_see_grievance_id(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select public.can_see_grievance(g) from grievances g where g.id = p_id), false);
$$;

------------------------------------------------------------------ triggers
-- due date from category SLA; updated_at; resolved_at / closed_at
create or replace function public.grievance_before() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    select now() + make_interval(hours => c.sla_hours) into new.due_at
      from categories c where c.id = new.category_id;
    if new.urgency = 'emergency' then new.due_at := now() + interval '24 hours'; end if;
  else
    -- Volunteers may only move status forward / add notes; not reassign or re-route.
    if public.staff_role_of() = 'volunteer' and (
         new.assigned_to is distinct from old.assigned_to
      or new.category_id is distinct from old.category_id
      or new.area_id     is distinct from old.area_id
      or new.due_at      is distinct from old.due_at
      or new.citizen_id  is distinct from old.citizen_id) then
      raise exception 'not_allowed';
    end if;
    if new.citizen_id is distinct from old.citizen_id or new.ticket_no is distinct from old.ticket_no then
      raise exception 'immutable_field';
    end if;
  end if;
  if new.status = 'resolved' and (tg_op = 'INSERT' or old.status <> 'resolved') then
    new.resolved_at := now();
  end if;
  if new.status = 'closed' and (tg_op = 'INSERT' or old.status <> 'closed') then
    new.closed_at := now();
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger trg_grievance_before before insert or update on public.grievances
for each row execute function public.grievance_before();

create or replace function public.grievance_after() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into grievance_updates (grievance_id, status, note_ta, note_en, is_public, created_by)
    values (new.id, 'received', 'உங்கள் புகார் பெறப்பட்டது.', 'Your grievance has been received.', true, new.citizen_id);
  else
    if new.status is distinct from old.status
       or new.assigned_to is distinct from old.assigned_to
       or new.duplicate_of is distinct from old.duplicate_of
       or new.category_id is distinct from old.category_id
       or new.area_id is distinct from old.area_id then
      insert into audit_log (actor, action, entity, entity_id, before, after)
      values (auth.uid(),
              case when new.status is distinct from old.status then 'status_change' else 'grievance_update' end,
              'grievance', new.id::text,
              jsonb_build_object('status', old.status, 'assigned_to', old.assigned_to,
                                 'duplicate_of', old.duplicate_of, 'category_id', old.category_id, 'area_id', old.area_id),
              jsonb_build_object('status', new.status, 'assigned_to', new.assigned_to,
                                 'duplicate_of', new.duplicate_of, 'category_id', new.category_id, 'area_id', new.area_id));
    end if;
  end if;
  return new;
end $$;
create trigger trg_grievance_after after insert or update on public.grievances
for each row execute function public.grievance_after();

-- Generic audit trigger for CMS/settings/staff tables
create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into audit_log (actor, action, entity, entity_id, before, after)
  values (auth.uid(), lower(tg_op), tg_table_name,
          coalesce(case when tg_op = 'DELETE' then null else to_jsonb(new) end, to_jsonb(old)) ->> (tg_argv[0]),
          case when tg_op = 'INSERT' then null else to_jsonb(old) end,
          case when tg_op = 'DELETE' then null else to_jsonb(new) end);
  return coalesce(new, old);
end $$;

create trigger trg_audit_staff after insert or update or delete on public.staff
for each row execute function public.audit_row('user_id');
create trigger trg_audit_settings after insert or update or delete on public.site_settings
for each row execute function public.audit_row('key');
create trigger trg_audit_content after insert or update or delete on public.site_content
for each row execute function public.audit_row('key');
create trigger trg_audit_contacts after insert or update or delete on public.civic_contacts
for each row execute function public.audit_row('id');
create trigger trg_audit_areas after insert or update or delete on public.areas
for each row execute function public.audit_row('id');
create trigger trg_audit_categories after insert or update or delete on public.categories
for each row execute function public.audit_row('id');
create trigger trg_audit_activities after insert or update or delete on public.activities
for each row execute function public.audit_row('id');

------------------------------------------------------------------ citizen RPCs (the ONLY way citizens write)
create or replace function public.submit_grievance(
  p_category_id int, p_area_id int, p_street text, p_landmark text,
  p_lat double precision, p_lng double precision,
  p_title text, p_description text, p_urgency public.urgency_level,
  p_full_name text, p_lang text, p_consent boolean)
returns table (id uuid, ticket_no text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_count int; v_phone text;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if not coalesce(p_consent, false) then raise exception 'consent_required'; end if;
  select u.phone into v_phone from auth.users u where u.id = v_uid;
  if v_phone is null or v_phone = '' then raise exception 'phone_required'; end if;
  if not exists (select 1 from categories c where c.id = p_category_id and c.active) then
    raise exception 'invalid_category'; end if;
  if not exists (select 1 from areas a where a.id = p_area_id and a.active) then
    raise exception 'invalid_area'; end if;
  if exists (select 1 from site_settings s where s.key = 'maintenance_mode' and s.value = 'true'::jsonb) then
    raise exception 'maintenance'; end if;

  select count(*) into v_count from grievances g
   where g.citizen_id = v_uid and g.created_at > now() - interval '24 hours';
  if v_count >= 5 then raise exception 'rate_limited'; end if;

  insert into profiles (id, full_name, phone, preferred_lang)
  values (v_uid, left(btrim(p_full_name), 120), v_phone, case when p_lang = 'en' then 'en' else 'ta' end)
  on conflict on constraint profiles_pkey do update
    set full_name = excluded.full_name, preferred_lang = excluded.preferred_lang;

  return query
  insert into grievances as g (citizen_id, category_id, area_id, street, landmark, lat, lng,
                          title, description, urgency, lang, consent_at)
  values (v_uid, p_category_id, p_area_id, btrim(p_street), nullif(btrim(p_landmark), ''), p_lat, p_lng,
          btrim(p_title), btrim(p_description), coalesce(p_urgency, 'normal'),
          case when p_lang = 'en' then 'en' else 'ta' end, now())
  returning g.id, g.ticket_no, g.created_at;
end $$;

-- Attach an uploaded file to the citizen's own new grievance (within 1 hour of submitting)
create or replace function public.attach_citizen_media(p_grievance_id uuid, p_kind public.media_kind, p_path text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_id bigint; v_count int;
begin
  if p_kind not in ('citizen_photo','citizen_voice') then raise exception 'not_allowed'; end if;
  if split_part(p_path, '/', 1) <> auth.uid()::text or split_part(p_path, '/', 2) <> p_grievance_id::text then
    raise exception 'invalid_path'; end if;
  if not exists (select 1 from grievances g where g.id = p_grievance_id and g.citizen_id = auth.uid()
                   and g.created_at > now() - interval '1 hour') then
    raise exception 'not_allowed'; end if;
  select count(*) into v_count from media m where m.grievance_id = p_grievance_id and m.kind = p_kind;
  if (p_kind = 'citizen_photo' and v_count >= 3) or (p_kind = 'citizen_voice' and v_count >= 1) then
    raise exception 'too_many_files'; end if;
  insert into media (grievance_id, kind, path, uploaded_by) values (p_grievance_id, p_kind, p_path, auth.uid())
  returning id into v_id;
  return v_id;
end $$;

-- Rate once, only when resolved
create or replace function public.rate_grievance(p_id uuid, p_rating int, p_feedback text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_rating not between 1 and 5 then raise exception 'invalid_rating'; end if;
  update grievances set rating = p_rating, feedback = left(nullif(btrim(p_feedback), ''), 1000)
   where id = p_id and citizen_id = auth.uid() and status = 'resolved' and rating is null;
  if not found then raise exception 'not_allowed'; end if;
end $$;

-- Reopen once within 7 days of resolution
create or replace function public.reopen_grievance(p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if char_length(btrim(coalesce(p_reason, ''))) < 5 then raise exception 'reason_required'; end if;
  update grievances set status = 'in_progress', reopened_count = reopened_count + 1, resolved_at = null
   where id = p_id and citizen_id = auth.uid() and status = 'resolved'
     and resolved_at > now() - interval '7 days' and reopened_count = 0;
  if not found then raise exception 'not_allowed'; end if;
  insert into grievance_updates (grievance_id, status, note_ta, note_en, is_public, created_by)
  values (p_id, 'in_progress', 'குடிமகன் மீண்டும் திறந்தார்: ' || left(p_reason, 300),
          'Reopened by citizen: ' || left(p_reason, 300), true, auth.uid());
end $$;

-- Public timeline for the citizen's own grievance: staff first name only, public notes only
create or replace function public.get_public_timeline(p_grievance_id uuid)
returns table (id bigint, status public.grievance_status, note_ta text, note_en text,
               staff_first_name text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select u.id, u.status, u.note_ta, u.note_en,
         nullif(split_part(s.display_name, ' ', 1), '') as staff_first_name, u.created_at
    from grievance_updates u
    join grievances g on g.id = u.grievance_id
    left join staff s on s.user_id = u.created_by
   where u.grievance_id = p_grievance_id and u.is_public
     and (g.citizen_id = auth.uid() or public.can_see_grievance(g))
   order by u.created_at, u.id;
$$;

-- WhatsApp updates sign-up (anon); idempotent
create or replace function public.subscribe_updates(p_phone text, p_lang text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_phone !~ '^\+?[0-9]{10,13}$' then raise exception 'invalid_phone'; end if;
  insert into subscribers (phone, lang) values (p_phone, case when p_lang = 'en' then 'en' else 'ta' end)
  on conflict (phone) do update set lang = excluded.lang, consent_at = now(), unsubscribed_at = null;
end $$;

-- Public aggregate stats (no personal data)
create or replace function public.get_public_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'total', (select count(*) from grievances where duplicate_of is null),
    'resolved', (select count(*) from grievances where status in ('resolved','closed') and duplicate_of is null),
    'median_days', (select round((extract(epoch from percentile_cont(0.5) within group (order by resolved_at - created_at)) / 86400.0)::numeric, 1)
                    from grievances where resolved_at is not null),
    'areas', (select count(distinct area_id) from grievances),
    'by_category', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select c.slug, c.name_ta, c.name_en, count(g.id) as n
        from categories c left join grievances g on g.category_id = c.id and g.duplicate_of is null
        where c.active group by c.id order by n desc, c.sort) x),
    'by_area', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select a.name_ta, a.name_en, count(g.id) as n
        from areas a left join grievances g on g.area_id = a.id and g.duplicate_of is null
        where a.active group by a.id order by n desc, a.sort) x),
    'by_status', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select status, count(*) as n from grievances where duplicate_of is null group by status) x),
    'monthly', (select coalesce(jsonb_agg(x order by month), '[]'::jsonb) from (
        select to_char(date_trunc('month', created_at at time zone 'Asia/Kolkata'), 'YYYY-MM') as month,
               count(*) as received, count(*) filter (where resolved_at is not null) as resolved
        from grievances where created_at > now() - interval '12 months' and duplicate_of is null group by 1) x),
    'resolved_this_week', (select count(*) from grievances where resolved_at > now() - interval '7 days')
  );
$$;

------------------------------------------------------------------ staff RPCs
create or replace function public.staff_set_status(
  p_id uuid, p_status public.grievance_status, p_note_ta text, p_note_en text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() or not public.can_see_grievance_id(p_id) then raise exception 'not_allowed'; end if;
  if char_length(btrim(coalesce(p_note_ta, ''))) < 3 then raise exception 'public_note_required'; end if;
  if public.staff_role_of() = 'volunteer' and p_status in ('closed','rejected') then raise exception 'not_allowed'; end if;
  update grievances set status = p_status where id = p_id;
  insert into grievance_updates (grievance_id, status, note_ta, note_en, is_public, created_by)
  values (p_id, p_status, btrim(p_note_ta), nullif(btrim(p_note_en), ''), true, auth.uid());
end $$;

create or replace function public.staff_assign(p_id uuid, p_assignee uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  if public.staff_role_of() not in ('super_admin','coordinator') or not public.can_see_grievance_id(p_id) then
    raise exception 'not_allowed'; end if;
  select display_name into v_name from staff where user_id = p_assignee and active;
  if v_name is null then raise exception 'invalid_assignee'; end if;
  update grievances set assigned_to = p_assignee,
         status = case when status = 'received' then 'assigned'::grievance_status else status end
   where id = p_id;
  insert into grievance_updates (grievance_id, status, note_ta, note_en, is_public, created_by)
  values (p_id, 'assigned', 'உங்கள் புகார் எங்கள் குழு உறுப்பினரிடம் ஒப்படைக்கப்பட்டது.',
          'Your grievance has been assigned to a team member.', true, auth.uid());
end $$;

create or replace function public.staff_add_note(p_id uuid, p_note text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() or not public.can_see_grievance_id(p_id) then raise exception 'not_allowed'; end if;
  if char_length(btrim(coalesce(p_note, ''))) < 2 then raise exception 'note_required'; end if;
  insert into grievance_updates (grievance_id, status, note_ta, note_en, is_public, created_by)
  values (p_id, null, btrim(p_note), null, false, auth.uid());
end $$;

create or replace function public.staff_mark_duplicate(p_id uuid, p_of uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_ticket text;
begin
  if public.staff_role_of() not in ('super_admin','coordinator') or not public.can_see_grievance_id(p_id) then
    raise exception 'not_allowed'; end if;
  if p_id = p_of then raise exception 'invalid_duplicate'; end if;
  select ticket_no into v_ticket from grievances where id = p_of;
  if v_ticket is null then raise exception 'invalid_duplicate'; end if;
  update grievances set duplicate_of = p_of, status = 'closed' where id = p_id;
  insert into grievance_updates (grievance_id, status, note_ta, note_en, is_public, created_by)
  values (p_id, 'closed', 'இதே பிரச்சனை ஏற்கனவே ' || v_ticket || ' எண்ணில் பதிவாகியுள்ளது. அதன் மூலம் தீர்வு காணப்படும்.',
          'The same issue is already registered as ' || v_ticket || ' and will be resolved there.', true, auth.uid());
end $$;

-- Reveal a citizen's phone to staff (logged)
create or replace function public.staff_reveal_phone(p_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_phone text;
begin
  if not public.is_staff() or not public.can_see_grievance_id(p_id) then raise exception 'not_allowed'; end if;
  select coalesce(p.phone, u.phone) into v_phone
    from grievances g join auth.users u on u.id = g.citizen_id left join profiles p on p.id = g.citizen_id
   where g.id = p_id;
  insert into audit_log (actor, action, entity, entity_id) values (auth.uid(), 'reveal_phone', 'grievance', p_id::text);
  return v_phone;
end $$;

-- Duplicate hints: same category within 150 m (if pinned) or same area + street in the last 30 days
create or replace function public.staff_duplicate_hints(p_id uuid)
returns table (id uuid, ticket_no text, title text, status public.grievance_status, created_at timestamptz, distance_m int)
language sql stable security definer set search_path = public as $$
  with me as (select * from grievances where id = p_id and public.is_staff() and public.can_see_grievance(grievances))
  select g.id, g.ticket_no, g.title, g.status, g.created_at,
         case when me.lat is not null and g.lat is not null then
           round(6371000 * 2 * asin(sqrt(power(sin(radians(g.lat - me.lat) / 2), 2)
             + cos(radians(me.lat)) * cos(radians(g.lat)) * power(sin(radians(g.lng - me.lng) / 2), 2))))::int
         end as distance_m
    from me join grievances g on g.id <> me.id and g.category_id = me.category_id
   where g.status in ('received','assigned','in_progress')
     and g.duplicate_of is null
     and (
       (me.lat is not null and g.lat is not null and
        6371000 * 2 * asin(sqrt(power(sin(radians(g.lat - me.lat) / 2), 2)
          + cos(radians(me.lat)) * cos(radians(g.lat)) * power(sin(radians(g.lng - me.lng) / 2), 2))) <= 150)
       or (g.area_id = me.area_id and lower(btrim(g.street)) = lower(btrim(me.street))
           and g.created_at > now() - interval '30 days'))
   order by g.created_at desc
   limit 10;
$$;

------------------------------------------------------------------ grants
revoke execute on all functions in schema public from public, anon;
grant execute on function public.get_public_stats() to anon, authenticated;
grant execute on function public.subscribe_updates(text, text) to anon, authenticated;
grant execute on function public.is_staff(), public.staff_role_of(),
  public.can_see_grievance(public.grievances), public.can_see_grievance_id(uuid) to authenticated;
grant execute on function public.submit_grievance(int,int,text,text,double precision,double precision,text,text,public.urgency_level,text,text,boolean) to authenticated;
grant execute on function public.attach_citizen_media(uuid, public.media_kind, text) to authenticated;
grant execute on function public.rate_grievance(uuid,int,text) to authenticated;
grant execute on function public.reopen_grievance(uuid,text) to authenticated;
grant execute on function public.get_public_timeline(uuid) to authenticated;
grant execute on function public.staff_set_status(uuid, public.grievance_status, text, text),
  public.staff_assign(uuid, uuid), public.staff_add_note(uuid, text), public.staff_mark_duplicate(uuid, uuid),
  public.staff_reveal_phone(uuid), public.staff_duplicate_hints(uuid) to authenticated;
-- RLS policies call these as anon too (they return false/null for anon)
grant execute on function public.is_staff(), public.staff_role_of(), public.can_see_grievance(public.grievances) to anon;
alter default privileges in schema public revoke execute on functions from public, anon;
