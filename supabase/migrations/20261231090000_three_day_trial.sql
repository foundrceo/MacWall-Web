-- The free trial goes from 24 hours to 3 days for everyone (owner, 2026-12-31).
-- The app shows the end the server signs, and macwall-license-verify signs the
-- `ends_at` it reads back from this table, so the table can set the length.
--
--   1. "Your trial has ended" waits 3 days (only the age check changes).
--   2. No new trial is stored shorter than 3 days, whichever copy of the
--      function is deployed. A longer TRIAL_SECONDS still wins; to go shorter,
--      change this trigger too.
--   3. Trials started in the last 3 days run 3 days from their start. Older
--      ones would still be over, so they are left alone.
--
-- One transaction, safe to run twice.
-- Undo: run 20261226101000_faster_trial_email_enqueue.sql again, then
--   drop trigger macwall_device_trials_minimum on public.macwall_device_trials;
--   update public.macwall_device_trials set ends_at = started_at + interval '24 hours'
--     where ends_at = started_at + interval '3 days' and ends_at > now();

create or replace function public.enqueue_macwall_trial_ended_emails(p_limit integer default 40)
returns integer
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_limit integer := greatest(1, least(coalesce(p_limit, 40), 80));
  v_count integer := 0;
begin
  -- MATERIALIZED keeps the two per-email functions away from every old lead.
  with fresh as materialized (
    select t.visitor_id, t.email, t.trial_started_at
    from public.macwall_trial_leads t
    where t.trial_started_at <= now() - interval '3 days'
      and t.unsubscribed_at is null
      and not exists (
        select 1 from public.macwall_trial_ended_queue q
        where q.visitor_id = t.visitor_id and q.step = 'ended'
      )
      and not exists (
        select 1 from public.macwall_trial_ended_queue q
        where lower(q.email) = lower(t.email) and q.step = 'ended'
      )
      and not exists (
        select 1 from public.macwall_checkout_recovery_queue r
        where r.customer_email is not null
          and lower(r.customer_email) = lower(t.email)
          and r.status in ('pending', 'sent')
          and r.created_at > now() - interval '14 days'
      )
  ), candidates as (
    select f.visitor_id, f.email
    from fresh f
    where not public.macwall_email_suppressed(f.email)
      and not public.macwall_email_converted(f.email)
    order by f.trial_started_at asc
    limit v_limit
  )
  insert into public.macwall_trial_ended_queue (visitor_id, email, step, scheduled_send_at, status)
  select visitor_id, email, 'ended', now(), 'pending'
  from candidates
  on conflict do nothing;

  get diagnostics v_count = row_count;
  return v_count;
end;
$function$;

create or replace function public.macwall_device_trial_minimum()
returns trigger
language plpgsql
set search_path to ''
as $function$
begin
  new.ends_at := greatest(new.ends_at, new.started_at + interval '3 days');
  return new;
end;
$function$;

revoke all on function public.macwall_device_trial_minimum() from public, anon, authenticated;

drop trigger if exists macwall_device_trials_minimum on public.macwall_device_trials;
create trigger macwall_device_trials_minimum
  before insert on public.macwall_device_trials
  for each row execute function public.macwall_device_trial_minimum();

update public.macwall_device_trials
set ends_at = started_at + interval '3 days'
where started_at > now() - interval '3 days'
  and ends_at < started_at + interval '3 days';
