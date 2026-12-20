-- Christmas / New Year Sale campaign (30% off, HOLIDAY30, through December 31): everyone who
-- gave us an address and never bought, in every country. Sent by
-- send-app-update-emails (audience "holiday_sale"); the last-day reminder is a
-- second campaign name over the same list.

alter table public.macwall_app_update_emails
  drop constraint macwall_app_update_emails_audience_check;
alter table public.macwall_app_update_emails
  add constraint macwall_app_update_emails_audience_check
  check (audience = any (array[
    'customer', 'trial', 'winback', 'diwali',
    'black_friday', 'black_friday_checkout', 'affiliate', 'holiday_sale'
  ]));

-- Trial users whose trial is over first (newest first), then people who only
-- opened a checkout. Left out: buyers, suppressed and unsubscribed addresses,
-- trials still running, anyone mailed in the last 20 hours and anyone this
-- campaign already reached.
create function public.macwall_sale_campaign_candidates(
  p_campaign text, p_limit integer
) returns table(email text, checkout_only boolean)
language sql stable security definer set search_path = '' as $$
  with buyers as (
    select lower(trim(customer_email)) as e from public.macwall_licenses
      where status = 'active' and customer_email is not null
    union select lower(trim(customer_email)) from public.macwall_stripe_license_emails
      where customer_email is not null
    union select lower(trim(customer_email)) from public.macwall_whop_license_emails
      where customer_email is not null
    union select lower(trim(customer_email)) from public.macwall_cashfree_license_emails
      where customer_email is not null
  ),
  excluded as (
    select lower(trim(email)) as e from public.macwall_email_suppressions
    union select lower(trim(email)) from public.macwall_trial_leads
      where unsubscribed_at is not null
         or trial_started_at + interval '24 hours' > now()
    union select lower(trim(customer_email)) from public.macwall_checkout_recovery_queue
      where status = 'sent' and sent_at > now() - interval '20 hours' and customer_email is not null
    union select lower(trim(email)) from public.macwall_trial_ended_queue
      where status = 'sent' and sent_at > now() - interval '20 hours'
    union select email from public.macwall_app_update_emails
      where status = 'sent' and created_at > now() - interval '20 hours'
  ),
  trials as (
    select lower(trim(email)) as e, max(trial_started_at) as seen
    from public.macwall_trial_leads where email like '%@%' group by 1
  ),
  checkouts as (
    select e, max(at) as seen from (
      select lower(trim(customer_email)) as e, created_at as at
        from public.macwall_licenses where customer_email like '%@%'
      union all select lower(trim(customer_email)), created_at
        from public.macwall_checkout_recovery_queue where customer_email like '%@%'
    ) c group by e
  ),
  pool as (
    select e, seen, false as checkout_only from trials
    union all
    select c.e, c.seen, true from checkouts c
      where not exists (select 1 from trials t where t.e = c.e)
  )
  select p.e, p.checkout_only from pool p
  where p.e not in (select e from buyers where e is not null)
    and p.e not in (select e from excluded where e is not null)
    and not exists (
      select 1 from public.macwall_app_update_emails m
      where m.campaign = p_campaign and m.email = p.e
    )
  order by p.checkout_only, p.seen desc nulls last, p.e
  limit greatest(p_limit, 0);
$$;
revoke all on function public.macwall_sale_campaign_candidates(text, integer) from public, anon, authenticated;
grant execute on function public.macwall_sale_campaign_candidates(text, integer) to service_role;
