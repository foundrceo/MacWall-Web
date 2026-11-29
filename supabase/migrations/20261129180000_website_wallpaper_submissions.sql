-- Website wallpaper uploads.
--
-- The Mac app keeps writing community_uploads through submit_community_upload_v2.
-- This table is the public /upload path. Files live in the private Storage
-- bucket wallpaper-submissions (signed upload URLs only). Nothing here is
-- published until an admin runs publish_website_wallpaper_submission, which
-- inserts the same wallpapers / wallpaper_rights rows the app already reads.
--
-- Anonymous clients may insert one pending row for a file they uploaded and
-- may read approved rows (without the uploader email or the claim token).
-- They cannot update, delete, or publish.

create schema if not exists macwall_private;
revoke all on schema macwall_private from public;
grant usage on schema macwall_private to anon, authenticated, service_role;

create function macwall_private.wallpaper_tags_ok(tags text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(cardinality(tags), 0) <= 8
    and not exists (
      select 1
      from unnest(coalesce(tags, '{}'::text[])) as tag
      where char_length(tag) < 1
        or char_length(tag) > 24
        or tag !~ '^[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?$'
    );
$$;

do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'wallpaper-submissions',
      'wallpaper-submissions',
      false,
      104857600,
      array['video/mp4', 'video/quicktime', 'video/x-m4v', 'image/jpeg']
    )
    on conflict (id) do update
      set public = false,
          file_size_limit = excluded.file_size_limit,
          allowed_mime_types = excluded.allowed_mime_types;
  end if;
end $$;

create table public.wallpaper_submissions (
  id uuid primary key,
  claim_token uuid not null,
  title text not null,
  slug text not null,
  category text not null,
  tags text[] not null default '{}',
  creator_name text,
  credit_url text,
  uploader_email text not null,
  status text not null default 'pending',
  storage_path text not null,
  poster_path text not null,
  content_type text not null,
  file_size_bytes bigint not null,
  resolution text not null default '—',
  width integer,
  height integer,
  duration_seconds double precision not null default 0,
  rights_attested_at timestamptz not null,
  rights_attestation_version text not null,
  approved_wallpaper_id text,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wallpaper_submissions_status_chk
    check (status in ('pending', 'approved', 'rejected')),
  constraint wallpaper_submissions_storage_path_key unique (storage_path),
  constraint wallpaper_submissions_poster_path_key unique (poster_path),
  constraint wallpaper_submissions_category_chk
    check (category in (
      'Anime', 'Nature', 'Cars', 'Gaming', 'Space', 'Heroes', 'Dark', 'Abstract', 'Others'
    )),
  constraint wallpaper_submissions_title_len
    check (char_length(btrim(title)) between 2 and 80),
  constraint wallpaper_submissions_slug_chk
    check (slug ~ '^[a-z0-9][a-z0-9-]{0,78}[a-z0-9]$' and char_length(slug) between 2 and 80),
  constraint wallpaper_submissions_email_chk
    check (
      uploader_email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
      and char_length(uploader_email) <= 200
    ),
  constraint wallpaper_submissions_credit_url_chk
    check (
      credit_url is null
      or (credit_url ~* '^https?://[^[:space:]]+$' and char_length(credit_url) <= 500)
    ),
  constraint wallpaper_submissions_creator_len
    check (
      creator_name is null
      or (char_length(btrim(creator_name)) between 2 and 40)
    ),
  constraint wallpaper_submissions_size_chk
    check (file_size_bytes > 0 and file_size_bytes <= 104857600),
  constraint wallpaper_submissions_duration_chk
    check (duration_seconds >= 0.5 and duration_seconds <= 120),
  constraint wallpaper_submissions_tags_chk
    check (macwall_private.wallpaper_tags_ok(tags)),
  constraint wallpaper_submissions_content_type_chk
    check (content_type in ('video/mp4', 'video/quicktime', 'video/x-m4v')),
  constraint wallpaper_submissions_rights_chk
    check (
      rights_attested_at is not null
      and char_length(btrim(rights_attestation_version)) > 0
    )
);

comment on table public.wallpaper_submissions is
  'Website wallpaper submissions. status pending until an admin publishes. uploader_email is not readable by anon.';

create index wallpaper_submissions_status_created_idx
  on public.wallpaper_submissions (status, created_at desc);

create index wallpaper_submissions_claim_token_idx
  on public.wallpaper_submissions (claim_token);

alter table public.wallpaper_submissions enable row level security;

revoke all on table public.wallpaper_submissions from public, anon, authenticated;
grant select, insert, update, delete on table public.wallpaper_submissions to service_role;

grant insert (
  id, claim_token, title, slug, category, tags, creator_name, credit_url,
  uploader_email, storage_path, poster_path, content_type, file_size_bytes,
  resolution, width, height, duration_seconds, rights_attested_at,
  rights_attestation_version
) on table public.wallpaper_submissions to anon, authenticated;

grant select (
  id, title, slug, category, tags, creator_name, credit_url, status,
  resolution, width, height, duration_seconds, file_size_bytes,
  created_at, approved_wallpaper_id
) on table public.wallpaper_submissions to anon, authenticated;

-- Header claim, parsed safely. Missing or garbage tokens read as null.
create or replace function macwall_private.wallpaper_submission_claim_from_request()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  raw text;
begin
  raw := nullif(
    (current_setting('request.headers', true)::json->>'x-submission-token'),
    ''
  );
  if raw is null then
    return null;
  end if;
  return raw::uuid;
exception
  when others then
    return null;
end;
$$;

-- Reads the row as the table owner so the policy can check claim_token
-- without granting anon SELECT on that column. postgres bypasses RLS, so
-- this does not recurse.
create or replace function public.wallpaper_submission_row_visible(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.wallpaper_submissions as submission
    where submission.id = p_id
      and (
        submission.status = 'approved'
        or (
          submission.status = 'pending'
          and submission.claim_token =
            macwall_private.wallpaper_submission_claim_from_request()
        )
      )
  );
$$;

revoke all on function public.wallpaper_submission_row_visible(uuid) from public;
grant execute on function public.wallpaper_submission_row_visible(uuid) to anon, authenticated, service_role;

create policy wallpaper_submissions_insert_own_pending
  on public.wallpaper_submissions
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and approved_wallpaper_id is null
    and review_notes is null
    and claim_token is not null
    and rights_attested_at is not null
    and storage_path = id::text || '/' || claim_token::text || '/video.' ||
      case content_type
        when 'video/mp4' then 'mp4'
        when 'video/quicktime' then 'mov'
        when 'video/x-m4v' then 'm4v'
      end
    and poster_path = id::text || '/' || claim_token::text || '/poster.jpg'
  );

create policy wallpaper_submissions_select_approved_or_own
  on public.wallpaper_submissions
  for select
  to anon, authenticated
  using (public.wallpaper_submission_row_visible(id));

-- No UPDATE or DELETE policies: anon cannot change a row after insert.
-- Status changes go through the review functions below.

create or replace function macwall_private.wallpaper_submissions_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  object_size bigint;
  poster_size bigint;
begin
  new.updated_at := now();
  new.uploader_email := lower(btrim(new.uploader_email));

  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.approved_wallpaper_id := null;
    new.review_notes := null;

    if to_regclass('storage.objects') is not null then
      execute
        'select (metadata->>''size'')::bigint from storage.objects where bucket_id = $1 and name = $2'
        into object_size
        using 'wallpaper-submissions', new.storage_path;
      if not found then
        raise exception 'upload_missing';
      end if;
      if object_size is not null and object_size <> new.file_size_bytes then
        raise exception 'file_size_mismatch';
      end if;
      execute
        'select (metadata->>''size'')::bigint from storage.objects where bucket_id = $1 and name = $2'
        into poster_size
        using 'wallpaper-submissions', new.poster_path;
      if not found then
        raise exception 'poster_missing';
      end if;
      if poster_size is not null and (poster_size <= 0 or poster_size > 4194304) then
        raise exception 'poster_missing';
      end if;
    end if;
    return new;
  end if;

  if current_setting('macwall.wallpaper_review', true) is distinct from '1' then
    raise exception 'submission_locked';
  end if;
  if new.status not in ('pending', 'approved', 'rejected') then
    raise exception 'invalid_status';
  end if;
  if old.status <> 'pending' and new.status is distinct from old.status then
    raise exception 'submission_closed';
  end if;
  if new.status = 'approved' and new.approved_wallpaper_id is null then
    raise exception 'wallpaper_id_required';
  end if;
  return new;
end;
$$;

revoke all on function macwall_private.wallpaper_submissions_guard() from public;
grant execute on function macwall_private.wallpaper_submissions_guard() to anon, authenticated, service_role;

create trigger wallpaper_submissions_guard
  before insert or update on public.wallpaper_submissions
  for each row execute function macwall_private.wallpaper_submissions_guard();

create or replace function public.edit_website_wallpaper_submission(
  p_id uuid,
  p_title text,
  p_category text,
  p_tags text[],
  p_slug text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  submission public.wallpaper_submissions;
begin
  perform set_config('macwall.wallpaper_review', '1', true);
  select * into submission from public.wallpaper_submissions where id = p_id for update;
  if not found then
    raise exception 'submission_not_found';
  end if;
  if submission.status <> 'pending' then
    raise exception 'submission_not_pending';
  end if;
  update public.wallpaper_submissions
    set title = btrim(p_title),
        category = btrim(p_category),
        tags = coalesce(p_tags, '{}'),
        slug = p_slug
    where id = p_id
    returning * into submission;
  return jsonb_build_object('id', submission.id, 'status', submission.status);
end;
$$;

create or replace function public.reject_website_wallpaper_submission(
  p_id uuid,
  p_review_notes text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  notes text := nullif(btrim(coalesce(p_review_notes, '')), '');
  submission public.wallpaper_submissions;
begin
  if notes is null or char_length(notes) < 2 then
    raise exception 'rejection_reason_required';
  end if;
  perform set_config('macwall.wallpaper_review', '1', true);
  update public.wallpaper_submissions
    set status = 'rejected',
        review_notes = notes
    where id = p_id and status = 'pending'
    returning * into submission;
  if not found then
    raise exception 'submission_not_pending';
  end if;
  return jsonb_build_object('id', submission.id, 'status', submission.status);
end;
$$;

-- Publishes into wallpapers with the same fields approve_and_publish_community_upload
-- writes, plus the tags from the submission. The video and poster must already
-- be at p_video_key / p_thumb_key in the catalog bucket the app reads.
create or replace function public.publish_website_wallpaper_submission(
  p_id uuid,
  p_wallpaper_id text,
  p_video_key text,
  p_thumb_key text,
  p_review_notes text default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  submission public.wallpaper_submissions;
  notes text := nullif(btrim(coalesce(p_review_notes, '')), '');
  published_tags text[];
begin
  if p_wallpaper_id is null or p_wallpaper_id !~ '^[a-z0-9][a-z0-9-]{1,127}$' then
    raise exception 'invalid_wallpaper_id';
  end if;
  if p_video_key is distinct from ('videos/' || p_wallpaper_id || '.' ||
    case
      when p_video_key like '%.mp4' then 'mp4'
      when p_video_key like '%.mov' then 'mov'
      when p_video_key like '%.m4v' then 'm4v'
      else ''
    end) then
    raise exception 'invalid_video_key';
  end if;
  if p_thumb_key is distinct from ('thumbs/' || p_wallpaper_id || '.jpg') then
    raise exception 'invalid_thumb_key';
  end if;

  select * into submission from public.wallpaper_submissions where id = p_id for update;
  if not found then
    raise exception 'submission_not_found';
  end if;
  if submission.status <> 'pending' then
    raise exception 'submission_not_pending';
  end if;
  if exists (select 1 from public.wallpapers where id = p_wallpaper_id) then
    raise exception 'wallpaper_exists';
  end if;

  select coalesce(array_agg(tag order by tag), '{}')
    into published_tags
  from (
    select distinct tag
    from unnest(submission.tags || array['community']::text[]) as tag
    where tag <> ''
  ) as tags;

  insert into public.wallpapers (
    id, name, category, tags, resolution, duration_seconds, file_size_bytes,
    video_key, thumb_key, is_pro, is_featured, is_curated_pick, like_count,
    author_display_name, origin_type, source_url, submitted_at,
    moderation_status, rights_status, is_publicly_listed
  ) values (
    p_wallpaper_id,
    submission.title,
    submission.category,
    published_tags,
    submission.resolution,
    submission.duration_seconds,
    submission.file_size_bytes,
    p_video_key,
    p_thumb_key,
    false,
    false,
    false,
    0,
    submission.creator_name,
    'community_upload',
    submission.credit_url,
    submission.created_at,
    'approved',
    'attested',
    true
  );

  insert into public.wallpaper_rights (
    wallpaper_id,
    author_user_id,
    uploader_id,
    rights_basis,
    provenance_confidence,
    provenance_evidence
  ) values (
    p_wallpaper_id,
    case when submission.creator_name is not null then 'web:' || submission.id::text end,
    'web:' || submission.id::text,
    'own_work',
    'STRONG',
    'Website submission ' || submission.id::text ||
      ' attested ' || submission.rights_attestation_version ||
      ' at ' || to_char(submission.rights_attested_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI') ||
      ' UTC. Uploader email stays on wallpaper_submissions.'
  );

  perform set_config('macwall.wallpaper_review', '1', true);
  update public.wallpaper_submissions
    set status = 'approved',
        approved_wallpaper_id = p_wallpaper_id,
        review_notes = notes
    where id = submission.id;

  return jsonb_build_object(
    'id', submission.id,
    'status', 'approved',
    'wallpaper_id', p_wallpaper_id
  );
end;
$$;

revoke all on function public.edit_website_wallpaper_submission(uuid, text, text, text[], text) from public, anon, authenticated;
revoke all on function public.reject_website_wallpaper_submission(uuid, text) from public, anon, authenticated;
revoke all on function public.publish_website_wallpaper_submission(uuid, text, text, text, text) from public, anon, authenticated;

grant execute on function public.edit_website_wallpaper_submission(uuid, text, text, text[], text) to service_role;
grant execute on function public.reject_website_wallpaper_submission(uuid, text) to service_role;
grant execute on function public.publish_website_wallpaper_submission(uuid, text, text, text, text) to service_role;
