-- Hardening of what anyone with the public anon key can reach:
--   1. a per-IP limit on trial sign-ups (20 an hour) and support tickets (10 an hour)
--   2. pictures and reports in support tickets must be in our own storage
--   3. anon and authenticated lose TRUNCATE, TRIGGER, REFERENCES and MAINTAIN
--   4. the cron secret moves from the text of a cron job into Vault
-- Safe in one transaction and safe to run twice. Apply right after
-- 20261226100000_database_maintenance.sql. No secret is written in this file:
-- step 4 copies the value inside the database.
--
-- Check:
--   -- 1: rows appear within a day. None at all means the IP header doesn't
--   --    reach the function; the limit is then off and nothing else changed.
--   select operation, count(*), max(used) from public.macwall_public_operation_quotas
--     where operation in ('trial_lead_ip', 'support_ticket_ip') group by 1;
--   -- 2: a reply with a picture from the admin inbox still saves.
--   -- 3: only SELECT on wallpapers is left, and the catalog still loads.
--   select table_name, grantee, privilege_type from information_schema.role_table_grants
--     where table_schema = 'public' and grantee in ('anon', 'authenticated');
--   -- 4: true, and after the next recovery run (minutes 3, 18, 33, 48) a new 200.
--   select command like '%vault.decrypted_secrets%' from cron.job
--     where jobname = 'macwall-process-checkout-recovery';
--   select status_code, created from net._http_response order by created desc limit 3;
--
-- When CRON_SECRET is changed, change it here too, in the SQL editor:
--   select vault.update_secret(id, '<new value>') from vault.secrets
--     where name = 'macwall_cron_secret';
--
-- Undo:
--   1. run the two functions again without the block marked "Per-IP limit"
--   2. alter table public.app_feedback_messages drop constraint app_feedback_messages_image_host;
--      alter table public.app_feedback drop constraint app_feedback_diagnostics_host;
--   3. grant truncate, trigger, references, maintain on <table> to anon, authenticated;
--      (nothing uses these rights)
--   4. leave the Vault secret and the job as they are: both read the same value.
--
-- The held MacWall-App migrations 20261207120000 and 20261207150000 define these
-- two functions again and make reports private: before applying them, carry the
-- per-IP block over and drop or change app_feedback_diagnostics_host.

set local lock_timeout = '5s';

-- 1. Per-IP limits ----------------------------------------------------------

create or replace function public.register_macwall_trial_lead(p_visitor_id text, p_email text, p_device_token text default null::text, p_app_version text default null::text, p_os_version text default null::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
declare
  v_visitor text := nullif(trim(coalesce(p_visitor_id, '')), '');
  v_email text := lower(nullif(trim(coalesce(p_email, '')), ''));
  v_app text := nullif(trim(coalesce(p_app_version, '')), '');
  v_os text := nullif(trim(coalesce(p_os_version, '')), '');
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := coalesce(
    nullif(trim(v_headers ->> 'cf-connecting-ip'), ''),
    nullif(trim(split_part(coalesce(v_headers ->> 'x-forwarded-for', ''), ',', 1)), '')
  );
begin
  perform public.assert_macwall_device_token(p_visitor_id, p_device_token);

  if v_visitor is null or char_length(v_visitor) < 32 then
    raise exception 'invalid_visitor';
  end if;
  if v_email is null or char_length(v_email) < 5 or char_length(v_email) > 254 then
    raise exception 'invalid_email';
  end if;
  if v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_email';
  end if;

  -- Per-IP limit. The app still hears ok: the trial itself is not affected,
  -- only the address is not kept for emails.
  if v_ip is not null and not public.consume_macwall_public_quota(
    'trial_lead_ip', encode(sha256(convert_to(v_ip, 'UTF8')), 'hex'), 20, 3600
  ) then
    return jsonb_build_object('ok', true, 'visitor_id', v_visitor);
  end if;

  insert into public.macwall_trial_leads (
    visitor_id,
    email,
    trial_started_at,
    app_version,
    os_version,
    updated_at
  )
  values (
    v_visitor,
    v_email,
    now(),
    v_app,
    v_os,
    now()
  )
  on conflict (visitor_id) do update
  set
    email = excluded.email,
    trial_started_at = excluded.trial_started_at,
    app_version = coalesce(excluded.app_version, public.macwall_trial_leads.app_version),
    os_version = coalesce(excluded.os_version, public.macwall_trial_leads.os_version),
    updated_at = now();

  return jsonb_build_object('ok', true, 'visitor_id', v_visitor);
end;
$function$;

create or replace function public.submit_app_feedback(p_device_id text, p_sentiment text, p_name text, p_message text, p_app_version text default null::text, p_os_version text default null::text, p_device_model text default null::text, p_model_identifier text default null::text, p_chip text default null::text, p_memory_gb integer default null::integer, p_image_url text default null::text, p_chat_id text default null::text, p_first_author text default 'user'::text, p_needs_admin_reply boolean default true, p_diagnostics_url text default null::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_id uuid;
  v_message text := trim(coalesce(p_message, ''));
  v_image text := nullif(trim(coalesce(p_image_url, '')), '');
  v_diagnostics text := nullif(trim(coalesce(p_diagnostics_url, '')), '');
  v_sentiment public.app_feedback_sentiment;
  v_name text := coalesce(nullif(trim(coalesce(p_name, '')), ''), 'Visitor');
  v_memory integer := case when p_memory_gb is not null and p_memory_gb between 1 and 4096
                           then p_memory_gb else null end;
  v_preview text;
  v_author public.app_feedback_message_author;
  v_chat text := nullif(trim(coalesce(p_chat_id, '')), '');
  v_needs boolean := coalesce(p_needs_admin_reply, true);
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := coalesce(
    nullif(trim(v_headers ->> 'cf-connecting-ip'), ''),
    nullif(trim(split_part(coalesce(v_headers ->> 'x-forwarded-for', ''), ',', 1)), '')
  );
begin
  -- Per-IP limit. The website calls with the service role and limits its own
  -- visitors: every one of its calls comes from the same address.
  if v_ip is not null and not public.macwall_support_caller_is_service()
    and not public.consume_macwall_public_quota(
      'support_ticket_ip', encode(sha256(convert_to(v_ip, 'UTF8')), 'hex'), 10, 3600
    ) then
    raise exception 'rate_limited';
  end if;

  if (v_message is null or char_length(v_message) < 1) and v_image is null then
    raise exception 'message_required';
  end if;

  if char_length(v_message) > 4000 then
    v_message := left(v_message, 4000);
  end if;

  if v_image is not null and char_length(v_image) > 2048 then
    v_image := left(v_image, 2048);
  end if;

  if v_diagnostics is not null then
    if v_diagnostics not like '%/storage/v1/object/public/support-attachments/support-chat/%' then
      v_diagnostics := null;
    else
      v_diagnostics := left(v_diagnostics, 2048);
    end if;
  end if;

  if v_chat is not null then
    v_chat := left(v_chat, 40);
  end if;

  begin
    v_author := lower(trim(coalesce(p_first_author, 'user')))::public.app_feedback_message_author;
  exception
    when invalid_text_representation then
      v_author := 'user';
  end;

  if v_author not in ('user', 'assist') then
    v_author := 'user';
  end if;

  if v_author = 'assist' then
    v_needs := false;
  end if;

  v_preview := case
    when char_length(v_message) > 0 then v_message
    else 'Photo attachment'
  end;

  begin
    v_sentiment := coalesce(nullif(trim(lower(p_sentiment)), ''), 'neutral')::public.app_feedback_sentiment;
  exception
    when invalid_text_representation then
      v_sentiment := 'neutral';
  end;

  insert into public.app_feedback (
    device_id, sentiment, name, message, chat_id, app_version, os_version, device_model,
    model_identifier, chip, memory_gb, is_resolved, user_has_unread, needs_admin_reply,
    user_has_seen_reply, diagnostics_url, diagnostics_updated_at
  ) values (
    nullif(trim(coalesce(p_device_id, '')), ''),
    v_sentiment,
    left(v_name, 120),
    v_preview,
    v_chat,
    nullif(trim(coalesce(p_app_version, '')), ''),
    nullif(trim(coalesce(p_os_version, '')), ''),
    left(nullif(trim(coalesce(p_device_model, '')), ''), 80),
    left(nullif(trim(coalesce(p_model_identifier, '')), ''), 80),
    left(nullif(trim(coalesce(p_chip, '')), ''), 120),
    v_memory,
    false,
    false,
    v_needs,
    true,
    v_diagnostics,
    case when v_diagnostics is null then null else now() end
  )
  returning id into v_id;

  insert into public.app_feedback_messages (feedback_id, author, body, image_url)
  values (
    v_id,
    v_author,
    case when char_length(v_message) > 0 then v_message else '' end,
    v_image
  );

  return jsonb_build_object('id', v_id, 'status', 'received');
end;
$function$;

-- 2. Links in support tickets -------------------------------------------------

-- The admin inbox shows these, so they may only point at our own storage. Every
-- row there today passes.
alter table public.app_feedback_messages
  drop constraint if exists app_feedback_messages_image_host;
alter table public.app_feedback_messages
  add constraint app_feedback_messages_image_host check (
    image_url is null
    or image_url ~ '^https://(pxoqpyroqzsawbwajvkr\.supabase\.co/storage/|cdn\.macwall\.app/)'
  );
alter table public.app_feedback
  drop constraint if exists app_feedback_diagnostics_host;
alter table public.app_feedback
  add constraint app_feedback_diagnostics_host check (
    diagnostics_url is null
    or diagnostics_url like 'https://pxoqpyroqzsawbwajvkr.supabase.co/storage/v1/object/public/support-attachments/support-chat/%'
  );

-- 3. Table rights ---------------------------------------------------------------

-- Row level security doesn't cover TRUNCATE. New tables start with no rights for
-- the two public roles, so a migration has to grant what it means to open.
revoke truncate, trigger, references, maintain on all tables in schema public
  from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;

-- 4. Cron secret ----------------------------------------------------------------

-- Copies today's value from the recovery job into Vault. Stops, changing
-- nothing, if it finds no value or Vault doesn't give the same one back.
do $$
declare
  v_secret text;
begin
  if exists (select 1 from vault.secrets where name = 'macwall_cron_secret') then
    return;
  end if;
  select substring(command from $re$'x-cron-secret',\s*'([^']+)'$re$) into v_secret
    from cron.job where jobname = 'macwall-process-checkout-recovery';
  if v_secret is null then
    raise exception 'cron secret not found';
  end if;
  perform vault.create_secret(v_secret, 'macwall_cron_secret',
    'Same value as CRON_SECRET of the edge functions; change both together');
  if (select decrypted_secret from vault.decrypted_secrets
      where name = 'macwall_cron_secret') is distinct from v_secret then
    raise exception 'cron secret was not stored correctly';
  end if;
end;
$$;

create or replace function public.macwall_campaign_tick(p_payload jsonb)
 returns bigint
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_secret text;
begin
  select decrypted_secret into v_secret
    from vault.decrypted_secrets where name = 'macwall_cron_secret';
  if v_secret is null then
    raise exception 'cron secret not found';
  end if;
  return net.http_post(
    url := 'https://pxoqpyroqzsawbwajvkr.supabase.co/functions/v1/send-app-update-emails',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', v_secret),
    body := p_payload,
    timeout_milliseconds := 140000
  );
end;
$function$;

select cron.alter_job(jobid, command := $job$
  select net.http_post(
    url := 'https://pxoqpyroqzsawbwajvkr.supabase.co/functions/v1/process-checkout-recovery',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets
        where name = 'macwall_cron_secret')
    ),
    body := '{}'::jsonb
  ) as request_id;
  $job$)
  from cron.job where jobname = 'macwall-process-checkout-recovery';

-- The run log keeps each command as text: remove the runs that carry the value.
delete from cron.job_run_details
  where command like '%x-cron-secret%' and command not like '%vault.decrypted_secrets%';
