-- Housekeeping, no change anyone using the app or the site can see: keeps the
-- pg_net and pg_cron log tables small, runs checkout recovery from pg_cron less
-- often, counts a heart once, adds three indexes and drops leftovers.
-- Safe in one transaction and safe to run twice. Apply
-- 20261226102000_public_rpc_hardening.sql right after it.
--
-- Check:
--   select pg_size_pretty(pg_total_relation_size('net._http_response')),
--          pg_size_pretty(pg_total_relation_size('cron.job_run_details'));  -- a few MB
--   select jobname, schedule from cron.job;  -- 5 jobs; recovery at 3,18,33,48
--   -- the next morning, both new jobs 'succeeded':
--   select command, status from cron.job_run_details
--     where command like 'vacuum%' or command like 'delete from cron%';
--   -- 0, also after some hearts:
--   select count(*) from public.wallpapers w where like_count is distinct from
--     (select count(*) from public.wallpaper_likes l where l.wallpaper_id = w.id);
--
-- Undo:
--   select cron.unschedule('macwall-vacuum-pg-net');
--   select cron.unschedule('macwall-prune-cron-log');
--   select cron.alter_job(jobid, schedule := '* * * * *') from cron.job
--     where jobname = 'macwall-process-checkout-recovery';
--   the recount trigger: MacWall-App 20260619120000_sync_wallpaper_like_count.sql
--   drop index public.macwall_stripe_license_emails_license_key_idx,
--     public.macwall_stripe_license_emails_session_idx, public.macwall_licenses_payment_intent_idx;
--   create unique index macwall_license_devices_key_hwid_unique
--     on public.macwall_license_devices (license_key_hash, hwid_hash);
--   create index macwall_license_devices_license_key_hash_idx
--     on public.macwall_license_devices (license_key_hash);
--   alter function public.macwall_support_masked_before() reset search_path;
--   The storage policies need no undo: their bucket is gone. The emptied log
--   rows can't be brought back; nothing reads them.

-- Fail cleanly instead of making the app wait for a lock; just run it again.
set local lock_timeout = '5s';

-- pg_net's worker does not report table statistics, so autovacuum never cleans
-- its response table and the worker's own cleanup query kept getting slower.
truncate net._http_response;
select cron.schedule('macwall-vacuum-pg-net', '35 3 * * *',
  'vacuum (index_cleanup on) net._http_response');

-- Every pg_cron run since June was kept.
truncate cron.job_run_details;
select cron.schedule('macwall-prune-cron-log', '40 3 * * *',
  $$delete from cron.job_run_details where start_time < now() - interval '14 days'$$);

-- The website's Worker already calls checkout recovery every 5 minutes. This job
-- is the backup, on minutes the Worker doesn't use, so the two never overlap.
-- Don't unschedule it.
select cron.alter_job(jobid, schedule := '3,18,33,48 * * * *')
  from cron.job where jobname = 'macwall-process-checkout-recovery';

-- Two triggers kept the same like_count. tr_wallpaper_likes_bump stays: its +1/-1
-- is right even when two people like a wallpaper at once, a recount is not.
drop trigger if exists wallpaper_likes_refresh_count on public.wallpaper_likes;
drop function if exists public.trg_wallpaper_likes_refresh_count();

-- Lookups by key, checkout session and payment read the whole table without these.
create index if not exists macwall_stripe_license_emails_license_key_idx
  on public.macwall_stripe_license_emails (license_key);
create index if not exists macwall_stripe_license_emails_session_idx
  on public.macwall_stripe_license_emails (checkout_session_id);
create index if not exists macwall_licenses_payment_intent_idx
  on public.macwall_licenses (stripe_payment_intent_id)
  where stripe_payment_intent_id is not null;

-- Both are covered by the index behind the table's own unique constraint.
drop index if exists public.macwall_license_devices_key_hwid_unique;
drop index if exists public.macwall_license_devices_license_key_hash_idx;

alter function public.macwall_support_masked_before() set search_path = '';

-- Rules for the wallpaper-catalog bucket, which no longer exists.
drop policy if exists community_pending_select on storage.objects;
drop policy if exists community_pending_insert on storage.objects;
drop policy if exists catalog_videos_service_insert on storage.objects;
drop policy if exists catalog_thumbs_service_insert on storage.objects;
drop policy if exists catalog_videos_service_select on storage.objects;
drop policy if exists catalog_videos_service_update on storage.objects;
