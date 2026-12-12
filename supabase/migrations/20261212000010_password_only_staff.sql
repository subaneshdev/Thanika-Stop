-- The office chose password-only sign-in for staff (no authenticator app), 2026-12-12.
-- Staff powers now need only an active row in `staff`; the session's assurance level is ignored.
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff where user_id = auth.uid() and active);
$$;

create or replace function public.staff_role_of() returns public.staff_role
language sql stable security definer set search_path = public as $$
  select role from staff where user_id = auth.uid() and active;
$$;
