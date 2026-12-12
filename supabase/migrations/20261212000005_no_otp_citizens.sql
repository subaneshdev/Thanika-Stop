-- Thanika Stop · citizens without SMS OTP (office decision, 2026-12-12)
-- Citizens get an anonymous Supabase session on their device when they submit. Their name and mobile
-- are stored on the grievance. From any device, tracking needs the ticket number AND the same mobile.

alter table public.grievances
  add column citizen_name text check (char_length(citizen_name) <= 120),
  add column citizen_phone text check (citizen_phone ~ '^91[0-9]{10}$');
create index on public.grievances (citizen_phone);

alter table public.profiles drop constraint if exists profiles_phone_key;

-- RLS already limits rows: a citizen session sees only its own grievances; anon sees none.

drop function if exists public.submit_grievance(int,int,text,text,double precision,double precision,text,text,public.urgency_level,text,text,boolean);

create or replace function public.submit_grievance(
  p_category_id int, p_area_id int, p_street text, p_landmark text,
  p_lat double precision, p_lng double precision,
  p_title text, p_description text, p_urgency public.urgency_level,
  p_full_name text, p_phone text, p_lang text, p_consent boolean)
returns table (id uuid, ticket_no text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_count int;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if not coalesce(p_consent, false) then raise exception 'consent_required'; end if;
  if p_phone !~ '^91[0-9]{10}$' then raise exception 'invalid_phone'; end if;
  if char_length(btrim(coalesce(p_full_name, ''))) < 2 then raise exception 'invalid_name'; end if;
  if not exists (select 1 from categories c where c.id = p_category_id and c.active) then
    raise exception 'invalid_category'; end if;
  if not exists (select 1 from areas a where a.id = p_area_id and a.active) then
    raise exception 'invalid_area'; end if;
  if exists (select 1 from site_settings s where s.key = 'maintenance_mode' and s.value = 'true'::jsonb) then
    raise exception 'maintenance'; end if;

  -- 5 per 24h per device session, and per mobile number
  select count(*) into v_count from grievances g
   where (g.citizen_id = v_uid or g.citizen_phone = p_phone) and g.created_at > now() - interval '24 hours';
  if v_count >= 5 then raise exception 'rate_limited'; end if;

  insert into profiles (id, full_name, phone, preferred_lang)
  values (v_uid, left(btrim(p_full_name), 120), p_phone, case when p_lang = 'en' then 'en' else 'ta' end)
  on conflict on constraint profiles_pkey do update
    set full_name = excluded.full_name, phone = excluded.phone, preferred_lang = excluded.preferred_lang;

  return query
  insert into grievances as g (citizen_id, citizen_name, citizen_phone, category_id, area_id, street, landmark,
                               lat, lng, title, description, urgency, lang, consent_at)
  values (v_uid, left(btrim(p_full_name), 120), p_phone, p_category_id, p_area_id, btrim(p_street),
          nullif(btrim(p_landmark), ''), p_lat, p_lng, btrim(p_title), btrim(p_description),
          coalesce(p_urgency, 'normal'), case when p_lang = 'en' then 'en' else 'ta' end, now())
  returning g.id, g.ticket_no, g.created_at;
end $$;

-- Track from any device: ticket + mobile must match. Returns no personal data beyond what the citizen filed.
create or replace function public.track_grievance(p_ticket text, p_phone text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare g grievances; v jsonb;
begin
  select * into g from grievances
   where ticket_no = upper(btrim(p_ticket)) and citizen_phone = p_phone and anonymised_at is null;
  if g.id is null then return null; end if;
  select jsonb_build_object(
    'id', g.id, 'ticket_no', g.ticket_no, 'status', g.status, 'title', g.title,
    'category', (select jsonb_build_object('slug', c.slug, 'name_ta', c.name_ta, 'name_en', c.name_en) from categories c where c.id = g.category_id),
    'area', (select jsonb_build_object('name_ta', a.name_ta, 'name_en', a.name_en) from areas a where a.id = g.area_id),
    'created_at', g.created_at, 'due_at', g.due_at, 'resolved_at', g.resolved_at,
    'rating', g.rating, 'reopened_count', g.reopened_count,
    'can_reopen', (g.status = 'resolved' and g.reopened_count = 0 and g.resolved_at > now() - interval '7 days'),
    'can_rate', (g.status = 'resolved' and g.rating is null),
    'timeline', coalesce((select jsonb_agg(jsonb_build_object(
        'id', u.id, 'status', u.status, 'note_ta', u.note_ta, 'note_en', u.note_en,
        'staff_first_name', nullif(split_part(s.display_name, ' ', 1), ''), 'created_at', u.created_at)
        order by u.created_at, u.id)
      from grievance_updates u left join staff s on s.user_id = u.created_by
      where u.grievance_id = g.id and u.is_public), '[]'::jsonb),
    'resolution_photos', coalesce((select jsonb_agg(m.path order by m.created_at) from media m
      where m.grievance_id = g.id and m.kind = 'resolution_photo'), '[]'::jsonb)
  ) into v;
  return v;
end $$;

drop function if exists public.rate_grievance(uuid, int, text);
create or replace function public.rate_grievance(p_ticket text, p_phone text, p_rating int, p_feedback text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_rating not between 1 and 5 then raise exception 'invalid_rating'; end if;
  update grievances set rating = p_rating, feedback = left(nullif(btrim(p_feedback), ''), 1000)
   where ticket_no = upper(btrim(p_ticket)) and citizen_phone = p_phone and status = 'resolved' and rating is null;
  if not found then raise exception 'not_allowed'; end if;
end $$;

drop function if exists public.reopen_grievance(uuid, text);
create or replace function public.reopen_grievance(p_ticket text, p_phone text, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if char_length(btrim(coalesce(p_reason, ''))) < 5 then raise exception 'reason_required'; end if;
  update grievances set status = 'in_progress', reopened_count = reopened_count + 1, resolved_at = null
   where ticket_no = upper(btrim(p_ticket)) and citizen_phone = p_phone and status = 'resolved'
     and resolved_at > now() - interval '7 days' and reopened_count = 0
  returning id into v_id;
  if v_id is null then raise exception 'not_allowed'; end if;
  insert into grievance_updates (grievance_id, status, note_ta, note_en, is_public, created_by)
  values (v_id, 'in_progress', 'குடிமகன் மீண்டும் திறந்தார்: ' || left(p_reason, 300),
          'Reopened by citizen: ' || left(p_reason, 300), true, null);
end $$;

-- Staff phone reveal now reads the phone stored on the grievance
create or replace function public.staff_reveal_phone(p_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_phone text;
begin
  if not public.is_staff() or not public.can_see_grievance_id(p_id) then raise exception 'not_allowed'; end if;
  select coalesce(g.citizen_phone, p.phone) into v_phone
    from grievances g left join profiles p on p.id = g.citizen_id where g.id = p_id;
  insert into audit_log (actor, action, entity, entity_id) values (auth.uid(), 'reveal_phone', 'grievance', p_id::text);
  return v_phone;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.get_public_stats() to anon, authenticated;
grant execute on function public.subscribe_updates(text, text) to anon, authenticated;
grant execute on function public.is_staff(), public.staff_role_of(), public.can_see_grievance(public.grievances) to anon, authenticated;
grant execute on function public.can_see_grievance_id(uuid) to authenticated;
grant execute on function public.submit_grievance(int,int,text,text,double precision,double precision,text,text,public.urgency_level,text,text,text,boolean) to authenticated;
-- tracking, rating and reopening are called from server actions (after Turnstile) and work from any device
grant execute on function public.track_grievance(text, text) to anon, authenticated;
grant execute on function public.rate_grievance(text, text, int, text) to anon, authenticated;
grant execute on function public.reopen_grievance(text, text, text) to anon, authenticated;
grant execute on function public.attach_citizen_media(uuid, public.media_kind, text) to authenticated;
grant execute on function public.get_public_timeline(uuid) to authenticated;
grant execute on function public.staff_set_status(uuid, public.grievance_status, text, text),
  public.staff_assign(uuid, uuid), public.staff_add_note(uuid, text), public.staff_mark_duplicate(uuid, uuid),
  public.staff_reveal_phone(uuid), public.staff_duplicate_hints(uuid) to authenticated;
