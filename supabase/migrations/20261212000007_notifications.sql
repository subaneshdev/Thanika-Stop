-- Thanika Stop · notifications and scheduled jobs (§9.6). No SMS anywhere: residents chose
-- ticket + mobile tracking; updates go out on WhatsApp only when the office has set it up.
--
-- The database calls Edge Functions through pg_net. Two Vault secrets switch it on
-- (nothing is sent until both exist):
--   select vault.create_secret('https://<project-ref>.supabase.co/functions/v1', 'edge_base_url');
--   select vault.create_secret('<long random string>', 'edge_webhook_secret');
-- The same webhook secret goes into the functions' env as WEBHOOK_SECRET.

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create or replace function public.call_edge(p_fn text, p_body jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_url text; v_secret text;
begin
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'edge_base_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'edge_webhook_secret';
  if v_url is null or v_secret is null then return; end if;
  perform net.http_post(
    url := rtrim(v_url, '/') || '/' || p_fn,
    body := p_body,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', v_secret),
    timeout_milliseconds := 5000);
exception when others then
  -- A notification problem must never block a citizen's submission or a staff update.
  raise warning 'call_edge(%) failed: %', p_fn, sqlerrm;
end $$;
revoke execute on function public.call_edge(text, jsonb) from public, anon, authenticated;

-- Payloads carry ids only; the functions read what they need with the service role.
create or replace function public.notify_public_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.is_public then
    perform public.call_edge('notify-status', jsonb_build_object('update_id', new.id, 'grievance_id', new.grievance_id));
  end if;
  return null;
end $$;
create trigger trg_notify_status after insert on public.grievance_updates
for each row execute function public.notify_public_update();

create or replace function public.notify_new_grievance() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not new.demo then
    perform public.call_edge('notify-staff', jsonb_build_object('grievance_id', new.id));
  end if;
  return null;
end $$;
create trigger trg_notify_staff after insert on public.grievances
for each row execute function public.notify_new_grievance();

-- Schedules (cron runs in UTC): SLA reminders 09:00 IST daily, retention 09:30 IST on the 1st.
select cron.schedule('sla-reminders', '30 3 * * *', $$select public.call_edge('sla-reminders')$$);
select cron.schedule('retention', '0 4 1 * *', $$select public.call_edge('retention')$$);
