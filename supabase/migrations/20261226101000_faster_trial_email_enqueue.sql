-- The trial email queue asked "unsubscribed?" and "bought?" for every trial ever
-- started, 144 times a day. Same people, order and limit as before: the cheap
-- filters now run first, so those two questions are asked for a few hundred.
-- Safe in one transaction and safe to run twice; who may call it doesn't change.
--
-- Check: new calls take well under 100 ms on average (it was several hundred):
--   select calls, mean_exec_time from pg_stat_statements
--     where query like '%enqueue_macwall_trial_ended_emails%';
--   and trial emails keep going out:
--   select max(created_at) from public.macwall_trial_ended_queue where step = 'ended';
--
-- Undo: move "not macwall_email_suppressed" and "not macwall_email_converted"
--   back into the first WHERE below and run it again. Don't take the older copy in
--   MacWall-App 20260914120000: it has no unsubscribe check.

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
    where t.trial_started_at <= now() - interval '24 hours'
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
