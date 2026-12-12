-- Thanika Stop · Row Level Security on EVERY table (§9.4)

-- grievances: citizens read their own; staff read/update what their role allows.
-- NO insert/update/delete policies for citizens (they use RPCs). No deletes at all.
alter table public.grievances enable row level security;
create policy g_citizen_read on public.grievances for select to authenticated using (citizen_id = auth.uid());
create policy g_staff_read   on public.grievances for select to authenticated
  using (public.is_staff() and public.can_see_grievance(grievances));
create policy g_staff_update on public.grievances for update to authenticated
  using (public.is_staff() and public.can_see_grievance(grievances))
  with check (public.is_staff());

alter table public.grievance_updates enable row level security;
create policy gu_citizen_read on public.grievance_updates for select to authenticated
  using (is_public and exists (select 1 from public.grievances g where g.id = grievance_id and g.citizen_id = auth.uid()));
create policy gu_staff_read on public.grievance_updates for select to authenticated
  using (public.is_staff() and public.can_see_grievance_id(grievance_id));
create policy gu_staff_insert on public.grievance_updates for insert to authenticated
  with check (public.is_staff() and public.can_see_grievance_id(grievance_id) and created_by = auth.uid());

alter table public.media enable row level security;
create policy m_citizen_read on public.media for select to authenticated
  using (exists (select 1 from public.grievances g where g.id = grievance_id and g.citizen_id = auth.uid()));
create policy m_staff_read on public.media for select to authenticated
  using (public.is_staff() and public.can_see_grievance_id(grievance_id));
create policy m_staff_insert on public.media for insert to authenticated
  with check (public.is_staff() and kind = 'resolution_photo' and uploaded_by = auth.uid()
              and public.can_see_grievance_id(grievance_id));
-- citizen media rows are created only through attach_citizen_media()

-- Public read-only tables: public read of active rows; super_admin writes
alter table public.areas enable row level security;
create policy a_read  on public.areas for select using (active or public.is_staff());
create policy a_admin on public.areas for all to authenticated
  using (public.staff_role_of() = 'super_admin') with check (public.staff_role_of() = 'super_admin');

alter table public.categories enable row level security;
create policy c_read  on public.categories for select using (active or public.is_staff());
create policy c_admin on public.categories for all to authenticated
  using (public.staff_role_of() = 'super_admin') with check (public.staff_role_of() = 'super_admin');

alter table public.civic_contacts enable row level security;
create policy cc_read  on public.civic_contacts for select using (active or public.is_staff());
create policy cc_admin on public.civic_contacts for all to authenticated
  using (public.staff_role_of() = 'super_admin') with check (public.staff_role_of() = 'super_admin');

alter table public.site_content enable row level security;
create policy sc_read  on public.site_content for select using (true);
create policy sc_admin on public.site_content for all to authenticated
  using (public.staff_role_of() = 'super_admin') with check (public.staff_role_of() = 'super_admin');

alter table public.site_settings enable row level security;
create policy ss_read  on public.site_settings for select using (true);
create policy ss_admin on public.site_settings for all to authenticated
  using (public.staff_role_of() = 'super_admin') with check (public.staff_role_of() = 'super_admin');

-- activities: public read where published; coordinators and super_admins write
alter table public.activities enable row level security;
create policy act_read  on public.activities for select using (published or public.is_staff());
create policy act_write on public.activities for all to authenticated
  using (public.staff_role_of() in ('super_admin','coordinator'))
  with check (public.staff_role_of() in ('super_admin','coordinator'));

-- Write-only public forms (anon can insert, only staff can read)
alter table public.volunteers enable row level security;
create policy v_insert on public.volunteers for insert to anon, authenticated with check (status = 'new');
create policy v_staff  on public.volunteers for select to authenticated using (public.is_staff());
create policy v_staff_update on public.volunteers for update to authenticated
  using (public.staff_role_of() in ('super_admin','coordinator'));

alter table public.subscribers enable row level security;
create policy sub_staff on public.subscribers for select to authenticated using (public.staff_role_of() = 'super_admin');
-- inserts go through subscribe_updates()

alter table public.appointments enable row level security;
create policy ap_insert on public.appointments for insert to anon, authenticated with check (status = 'requested');
create policy ap_staff  on public.appointments for select to authenticated using (public.is_staff());
create policy ap_staff_update on public.appointments for update to authenticated
  using (public.staff_role_of() in ('super_admin','coordinator'));

alter table public.data_requests enable row level security;
create policy dr_insert on public.data_requests for insert to anon, authenticated with check (status = 'open');
create policy dr_staff  on public.data_requests for select to authenticated using (public.staff_role_of() = 'super_admin');
create policy dr_staff_update on public.data_requests for update to authenticated
  using (public.staff_role_of() = 'super_admin');

alter table public.profiles enable row level security;
create policy p_self on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff());
create policy p_self_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

alter table public.staff enable row level security;
create policy s_self  on public.staff for select to authenticated using (user_id = auth.uid() or public.is_staff());
create policy s_admin on public.staff for all to authenticated
  using (public.staff_role_of() = 'super_admin') with check (public.staff_role_of() = 'super_admin');

alter table public.audit_log enable row level security;
create policy al_admin on public.audit_log for select to authenticated using (public.staff_role_of() = 'super_admin');

-- Column-level guard: citizens/anon never get table-wide write grants on core tables
revoke insert, update, delete on public.grievances, public.grievance_updates, public.media, public.audit_log from anon;
revoke insert, delete on public.grievances from authenticated;
revoke update, delete on public.audit_log from authenticated;
revoke delete on public.grievance_updates, public.media from authenticated;
