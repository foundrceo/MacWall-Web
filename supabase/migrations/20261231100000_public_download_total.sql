-- The "63,000+ downloads" line keeps itself up to date (owner, 2026-12-31).
-- Public on purpose, and gives away only what the site prints: installer
-- downloads (`download_redirect`, repeats included) rounded down to a thousand.
-- No sessions, dates or people. The site reads it at most hourly
-- (lib/social-proof/downloads.ts).
-- Undo: drop function public.macwall_download_total(); the site then keeps the
-- number from its last build.

create or replace function public.macwall_download_total()
returns integer
language sql
stable
security definer
set search_path to ''
as $function$
  select (count(*) / 1000 * 1000)::integer
  from public.site_analytics_events
  where event_name = 'download_redirect';
$function$;

revoke all on function public.macwall_download_total() from public;
grant execute on function public.macwall_download_total() to anon, authenticated, service_role;
