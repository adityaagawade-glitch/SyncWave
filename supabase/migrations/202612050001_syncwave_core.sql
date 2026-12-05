-- SyncWave Core Schema, RLS Policies, and Atomic Revision RPCs
-- SNH-WD-01: StateSync Web

create extension if not exists pgcrypto;

-- 1. Workspaces (Document layer current state + server-authoritative revision)
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  current_document jsonb not null check (
    jsonb_typeof(current_document) = 'object'
    and pg_column_size(current_document) <= 524288
  ),
  current_revision bigint not null default 1 check (current_revision >= 1),
  updated_by_device text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Workspace Members (Authoritative role source)
create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- 3. Immutable Revision History
create table if not exists public.workspace_revisions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  revision bigint not null check (revision >= 1),
  state jsonb not null check (
    jsonb_typeof(state) = 'object'
    and pg_column_size(state) <= 524288
  ),
  change_summary text not null default '',
  device_id text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (workspace_id, revision)
);

-- 4. Context Layer (Per-workspace, per-user, per-device; server received_at)
create table if not exists public.workspace_contexts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  device_name text not null default 'Browser',
  seq bigint not null check (seq >= 0),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and pg_column_size(payload) <= 131072
  ),
  received_at timestamptz not null default now(),
  unique (workspace_id, user_id, device_id)
);

-- 5. Registered Devices (Last-seen & last-reported pending counts only)
create table if not exists public.registered_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  device_name text not null check (char_length(device_name) between 1 and 80),
  last_seen_at timestamptz not null default now(),
  last_reported_pending_docs integer,
  last_reported_context_seq bigint,
  last_reported_context_dirty boolean,
  app_version text not null default '0.1.0',
  created_at timestamptz not null default now(),
  unique (user_id, device_id)
);

-- 6. Auditable Workspace Activity
create table if not exists public.workspace_activity (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text,
  event_type text not null,
  summary text not null,
  revision bigint,
  created_at timestamptz not null default now()
);

-- 7. Idempotency Operations Ledger
create table if not exists public.workspace_operations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  operation_id uuid not null,
  request_hash text not null,
  resulting_revision bigint,
  result_status text not null check (result_status in ('saved', 'conflict', 'error')),
  result_payload jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, operation_id)
);

-- Indexes
create index if not exists idx_workspace_members_user on public.workspace_members(user_id);
create index if not exists idx_workspace_revisions_ws_rev on public.workspace_revisions(workspace_id, revision desc);
create index if not exists idx_workspace_contexts_ws_user on public.workspace_contexts(workspace_id, user_id, received_at desc);
create index if not exists idx_workspace_activity_ws on public.workspace_activity(workspace_id, created_at desc);
create index if not exists idx_registered_devices_user on public.registered_devices(user_id, last_seen_at desc);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_workspaces_updated_at on public.workspaces;
create trigger trg_workspaces_updated_at
  before update on public.workspaces
  for each row execute function public.set_updated_at();

-- Enable RLS on every table
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_revisions enable row level security;
alter table public.workspace_contexts enable row level security;
alter table public.registered_devices enable row level security;
alter table public.workspace_activity enable row level security;
alter table public.workspace_operations enable row level security;

-- Helper membership check (SECURITY INVOKER)
create or replace function public.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.workspace_members m
    where m.workspace_id = p_workspace_id
      and m.user_id = (select auth.uid())
  );
$$;

-- RLS Policies
create policy "members_select_workspaces"
  on public.workspaces for select
  to authenticated
  using (public.is_workspace_member(id));

create policy "members_select_members"
  on public.workspace_members for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "members_select_revisions"
  on public.workspace_revisions for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "own_select_contexts"
  on public.workspace_contexts for select
  to authenticated
  using (
    user_id = (select auth.uid())
    and public.is_workspace_member(workspace_id)
  );

create policy "own_select_devices"
  on public.registered_devices for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "members_select_activity"
  on public.workspace_activity for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

create policy "own_select_operations"
  on public.workspace_operations for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Note: Direct INSERT/UPDATE/DELETE from clients on workspaces, workspace_members,
-- workspace_revisions, workspace_activity, workspace_operations, and workspace_contexts
-- are intentionally omitted (denied by RLS). All mutations go through secured RPCs below.

-- RPC 0: Get or create authenticated user's primary workspace (cross-device discovery)
create or replace function public.get_or_create_primary_workspace(
  p_title text,
  p_initial_state jsonb,
  p_device_id text,
  p_device_name text default 'Browser'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_ws public.workspaces%rowtype;
  v_new_id uuid := gen_random_uuid();
  v_patched_state jsonb;
begin
  if v_uid is null then
    return jsonb_build_object('status', 'error', 'code', 'unauthenticated', 'message', 'Authentication required.');
  end if;

  select w.* into v_ws
  from public.workspaces w
  join public.workspace_members m on m.workspace_id = w.id
  where m.user_id = v_uid
  order by w.created_at asc
  limit 1;

  if found then
    insert into public.registered_devices (user_id, device_id, device_name, last_seen_at)
    values (v_uid, p_device_id, coalesce(nullif(p_device_name, ''), 'Browser'), now())
    on conflict (user_id, device_id) do update
      set device_name = excluded.device_name,
          last_seen_at = now();
    return jsonb_build_object('status', 'existing', 'workspaceId', v_ws.id, 'revision', v_ws.current_revision);
  end if;

  if jsonb_typeof(p_initial_state) <> 'object' or pg_column_size(p_initial_state) > 524288 then
    return jsonb_build_object('status', 'error', 'code', 'invalid_payload', 'message', 'Invalid workspace seed payload.');
  end if;

  v_patched_state := jsonb_set(p_initial_state, '{workspaceId}', to_jsonb(v_new_id::text));

  insert into public.workspaces (id, owner_id, title, current_document, current_revision, updated_by_device)
  values (v_new_id, v_uid, p_title, v_patched_state, 1, p_device_id);

  insert into public.workspace_members (workspace_id, user_id, role)
  values (v_new_id, v_uid, 'owner');

  insert into public.workspace_revisions (workspace_id, revision, state, change_summary, device_id, created_by)
  values (v_new_id, 1, v_patched_state, 'Initial workspace seed', p_device_id, v_uid);

  insert into public.workspace_activity (workspace_id, user_id, device_id, event_type, summary, revision)
  values (v_new_id, v_uid, p_device_id, 'workspace_created', 'Created workspace ' || p_title, 1);

  insert into public.registered_devices (user_id, device_id, device_name, last_seen_at)
  values (v_uid, p_device_id, coalesce(nullif(p_device_name, ''), 'Browser'), now())
  on conflict (user_id, device_id) do update
    set device_name = excluded.device_name,
        last_seen_at = now();

  return jsonb_build_object('status', 'created', 'workspaceId', v_new_id, 'revision', 1);
end;
$$;

-- RPC 1: Create workspace with initial revision 1
create or replace function public.create_workspace_with_seed(
  p_workspace_id uuid,
  p_title text,
  p_initial_state jsonb,
  p_device_id text,
  p_device_name text default 'Browser'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_ws_id uuid := coalesce(p_workspace_id, gen_random_uuid());
  v_existing public.workspaces%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('status', 'error', 'code', 'unauthenticated', 'message', 'Authentication required.');
  end if;

  if jsonb_typeof(p_initial_state) <> 'object' or pg_column_size(p_initial_state) > 524288 then
    return jsonb_build_object('status', 'error', 'code', 'invalid_payload', 'message', 'Invalid or oversized workspace state.');
  end if;

  select * into v_existing from public.workspaces where id = v_ws_id;
  if found then
    if exists (select 1 from public.workspace_members where workspace_id = v_ws_id and user_id = v_uid) then
      return jsonb_build_object('status', 'exists', 'workspaceId', v_ws_id, 'revision', v_existing.current_revision);
    end if;
    return jsonb_build_object('status', 'error', 'code', 'forbidden', 'message', 'Workspace ID unavailable.');
  end if;

  insert into public.workspaces (id, owner_id, title, current_document, current_revision, updated_by_device)
  values (v_ws_id, v_uid, p_title, p_initial_state, 1, p_device_id);

  insert into public.workspace_members (workspace_id, user_id, role)
  values (v_ws_id, v_uid, 'owner');

  insert into public.workspace_revisions (workspace_id, revision, state, change_summary, device_id, created_by)
  values (v_ws_id, 1, p_initial_state, 'Initial workspace seed', p_device_id, v_uid);

  insert into public.workspace_activity (workspace_id, user_id, device_id, event_type, summary, revision)
  values (v_ws_id, v_uid, p_device_id, 'workspace_created', 'Created workspace ' || p_title, 1);

  insert into public.registered_devices (user_id, device_id, device_name, last_seen_at)
  values (v_uid, p_device_id, coalesce(nullif(p_device_name, ''), 'Browser'), now())
  on conflict (user_id, device_id) do update
    set device_name = excluded.device_name,
        last_seen_at = now();

  return jsonb_build_object('status', 'created', 'workspaceId', v_ws_id, 'revision', 1);
end;
$$;

-- RPC 2: Atomic Revision Commit with Optimistic Concurrency + Idempotency
create or replace function public.commit_workspace_revision(
  p_workspace_id uuid,
  p_expected_revision bigint,
  p_state jsonb,
  p_device_id text,
  p_change_summary text,
  p_operation_id uuid,
  p_request_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_ws public.workspaces%rowtype;
  v_role text;
  v_existing_op public.workspace_operations%rowtype;
  v_new_rev bigint;
  v_title text;
  v_result jsonb;
begin
  -- 1. Reject unauthenticated calls
  if v_uid is null then
    return jsonb_build_object('status', 'error', 'code', 'unauthenticated', 'message', 'Authentication required.');
  end if;

  -- 2. Lock workspace row first for serialization (or check existence)
  select * into v_ws
  from public.workspaces
  where id = p_workspace_id
  for update;

  if not found then
    return jsonb_build_object('status', 'error', 'code', 'not_found', 'message', 'Workspace not found or inaccessible.');
  end if;

  -- Verify membership
  select role into v_role
  from public.workspace_members
  where workspace_id = p_workspace_id and user_id = v_uid;

  if not found then
    return jsonb_build_object('status', 'error', 'code', 'not_found', 'message', 'Workspace not found or inaccessible.');
  end if;

  -- 4-6. Idempotency check for (user_id, operation_id)
  select * into v_existing_op
  from public.workspace_operations
  where user_id = v_uid and operation_id = p_operation_id;

  if found then
    if v_existing_op.workspace_id = p_workspace_id and v_existing_op.request_hash = p_request_hash then
      return v_existing_op.result_payload;
    else
      return jsonb_build_object(
        'status', 'error',
        'code', 'idempotency_key_reuse',
        'message', 'Operation ID reused with a different workspace or payload.'
      );
    end if;
  end if;

  -- 7. Verify role is owner or editor
  if v_role not in ('owner', 'editor') then
    return jsonb_build_object(
      'status', 'error',
      'code', 'forbidden',
      'message', 'Viewer role cannot commit document revisions.'
    );
  end if;

  -- 8. Validate JSON shape & payload size server-side
  if jsonb_typeof(p_state) <> 'object'
     or not (p_state ? 'widgets')
     or jsonb_typeof(p_state->'widgets') <> 'array'
     or pg_column_size(p_state) > 524288 then
    return jsonb_build_object(
      'status', 'error',
      'code', 'invalid_payload',
      'message', 'Invalid or oversized document payload.'
    );
  end if;

  -- 9-10. Compare expected_revision with locked workspace revision
  if v_ws.current_revision <> p_expected_revision then
    return jsonb_build_object(
      'status', 'conflict',
      'currentRevision', v_ws.current_revision,
      'remoteState', v_ws.current_document,
      'remoteDeviceId', v_ws.updated_by_device,
      'remoteUpdatedAt', v_ws.updated_at
    );
  end if;

  -- 11. Atomic increment, snapshot, activity, and idempotency ledger
  v_new_rev := v_ws.current_revision + 1;
  v_title := coalesce(nullif(p_state->>'title', ''), v_ws.title);

  update public.workspaces
  set title = v_title,
      current_document = p_state,
      current_revision = v_new_rev,
      updated_by_device = p_device_id
  where id = p_workspace_id;

  insert into public.workspace_revisions (workspace_id, revision, state, change_summary, device_id, created_by)
  values (p_workspace_id, v_new_rev, p_state, coalesce(p_change_summary, 'Document update'), p_device_id, v_uid);

  insert into public.workspace_activity (workspace_id, user_id, device_id, event_type, summary, revision)
  values (p_workspace_id, v_uid, p_device_id, 'revision_committed', coalesce(p_change_summary, 'Revision committed'), v_new_rev);

  v_result := jsonb_build_object(
    'status', 'saved',
    'newRevision', v_new_rev,
    'updatedAt', now()
  );

  insert into public.workspace_operations (user_id, workspace_id, operation_id, request_hash, resulting_revision, result_status, result_payload)
  values (v_uid, p_workspace_id, p_operation_id, p_request_hash, v_new_rev, 'saved', v_result);

  -- 12. Return saved
  return v_result;
end;
$$;

-- RPC 3: Monotonic Context Upsert (Never creates a document revision)
create or replace function public.upsert_workspace_context(
  p_workspace_id uuid,
  p_device_id text,
  p_device_name text,
  p_seq bigint,
  p_payload jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_existing_seq bigint;
  v_received_at timestamptz := now();
begin
  if v_uid is null then
    return jsonb_build_object('status', 'error', 'code', 'unauthenticated', 'message', 'Authentication required.');
  end if;

  if not exists (
    select 1 from public.workspace_members
    where workspace_id = p_workspace_id and user_id = v_uid
  ) then
    return jsonb_build_object('status', 'error', 'code', 'forbidden', 'message', 'Not a workspace member.');
  end if;

  if jsonb_typeof(p_payload) <> 'object' or pg_column_size(p_payload) > 131072 then
    return jsonb_build_object('status', 'error', 'code', 'invalid_payload', 'message', 'Invalid or oversized context payload.');
  end if;

  select seq into v_existing_seq
  from public.workspace_contexts
  where workspace_id = p_workspace_id and user_id = v_uid and device_id = p_device_id
  for update;

  if found and p_seq <= v_existing_seq then
    return jsonb_build_object('status', 'stale_seq', 'storedSeq', v_existing_seq);
  end if;

  insert into public.workspace_contexts (workspace_id, user_id, device_id, device_name, seq, payload, received_at)
  values (p_workspace_id, v_uid, p_device_id, coalesce(nullif(p_device_name, ''), 'Browser'), p_seq, p_payload, v_received_at)
  on conflict (workspace_id, user_id, device_id) do update
    set device_name = excluded.device_name,
        seq = excluded.seq,
        payload = excluded.payload,
        received_at = v_received_at;

  insert into public.registered_devices (user_id, device_id, device_name, last_seen_at, last_reported_context_seq, last_reported_context_dirty)
  values (v_uid, p_device_id, coalesce(nullif(p_device_name, ''), 'Browser'), v_received_at, p_seq, false)
  on conflict (user_id, device_id) do update
    set device_name = excluded.device_name,
        last_seen_at = v_received_at,
        last_reported_context_seq = p_seq,
        last_reported_context_dirty = false;

  return jsonb_build_object('status', 'ok', 'seq', p_seq, 'receivedAt', v_received_at);
end;
$$;

-- RPC 4: Device Heartbeat (last-reported pending counts)
create or replace function public.heartbeat_device(
  p_device_id text,
  p_device_name text,
  p_pending_docs integer,
  p_context_seq bigint,
  p_context_dirty boolean,
  p_app_version text default '0.1.0'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
begin
  if v_uid is null then
    return jsonb_build_object('status', 'error', 'code', 'unauthenticated');
  end if;

  insert into public.registered_devices (
    user_id, device_id, device_name, last_seen_at,
    last_reported_pending_docs, last_reported_context_seq, last_reported_context_dirty, app_version
  )
  values (
    v_uid, p_device_id, coalesce(nullif(p_device_name, ''), 'Browser'), v_now,
    p_pending_docs, p_context_seq, p_context_dirty, coalesce(p_app_version, '0.1.0')
  )
  on conflict (user_id, device_id) do update
    set device_name = excluded.device_name,
        last_seen_at = v_now,
        last_reported_pending_docs = excluded.last_reported_pending_docs,
        last_reported_context_seq = excluded.last_reported_context_seq,
        last_reported_context_dirty = excluded.last_reported_context_dirty,
        app_version = excluded.app_version;

  return jsonb_build_object('status', 'ok', 'lastSeenAt', v_now);
end;
$$;

-- RPC 5: Owner-only member role update (for testing/demoing permission downgrades safely)
create or replace function public.set_workspace_member_role(
  p_workspace_id uuid,
  p_target_user_id uuid,
  p_new_role text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_is_owner boolean := false;
begin
  if v_uid is null then
    return jsonb_build_object('status', 'error', 'code', 'unauthenticated');
  end if;

  if p_new_role not in ('owner', 'editor', 'viewer') then
    return jsonb_build_object('status', 'error', 'code', 'invalid_role');
  end if;

  select (w.owner_id = v_uid or coalesce(m.role, '') = 'owner') into v_is_owner
  from public.workspaces w
  left join public.workspace_members m on m.workspace_id = w.id and m.user_id = v_uid
  where w.id = p_workspace_id;

  if not coalesce(v_is_owner, false) then
    return jsonb_build_object('status', 'error', 'code', 'forbidden', 'message', 'Only workspace owner can change roles.');
  end if;

  update public.workspace_members
  set role = p_new_role
  where workspace_id = p_workspace_id and user_id = p_target_user_id;

  return jsonb_build_object('status', 'ok', 'role', p_new_role);
end;
$$;

-- Restrict RPC execution to authenticated users only
revoke all on function public.get_or_create_primary_workspace(text, jsonb, text, text) from public, anon;
revoke all on function public.create_workspace_with_seed(uuid, text, jsonb, text, text) from public, anon;
revoke all on function public.commit_workspace_revision(uuid, bigint, jsonb, text, text, uuid, text) from public, anon;
revoke all on function public.upsert_workspace_context(uuid, text, text, bigint, jsonb) from public, anon;
revoke all on function public.heartbeat_device(text, text, integer, bigint, boolean, text) from public, anon;
revoke all on function public.set_workspace_member_role(uuid, uuid, text) from public, anon;

grant execute on function public.get_or_create_primary_workspace(text, jsonb, text, text) to authenticated;
grant execute on function public.create_workspace_with_seed(uuid, text, jsonb, text, text) to authenticated;
grant execute on function public.commit_workspace_revision(uuid, bigint, jsonb, text, text, uuid, text) to authenticated;
grant execute on function public.upsert_workspace_context(uuid, text, text, bigint, jsonb) to authenticated;
grant execute on function public.heartbeat_device(text, text, integer, bigint, boolean, text) to authenticated;
grant execute on function public.set_workspace_member_role(uuid, uuid, text) to authenticated;

-- Enable Realtime notifications on workspaces & workspace_contexts
alter publication supabase_realtime add table public.workspaces;
alter publication supabase_realtime add table public.workspace_contexts;
