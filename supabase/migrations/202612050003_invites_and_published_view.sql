-- SyncWave Collaborative Invites & Published Snapshot View
create table if not exists public.workspace_invites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  code text not null unique,
  role text not null check (role in ('editor', 'viewer')),
  created_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

alter table public.workspace_invites enable row level security;

create policy "owners_select_invites"
  on public.workspace_invites for select
  to authenticated
  using (
    exists (
      select 1 from public.workspace_members m
      where m.workspace_id = workspace_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner', 'editor')
    )
  );

revoke all on public.workspace_invites from anon;

create or replace function public.create_workspace_invite(
  p_workspace_id uuid,
  p_role text default 'editor'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_member_role text;
  v_code text;
begin
  if v_uid is null then
    return jsonb_build_object('status', 'error', 'code', 'unauthenticated');
  end if;
  if p_role not in ('editor', 'viewer') then
    return jsonb_build_object('status', 'error', 'code', 'invalid_role');
  end if;

  select role into v_member_role
  from public.workspace_members
  where workspace_id = p_workspace_id and user_id = v_uid;

  if v_member_role is null or v_member_role <> 'owner' then
    return jsonb_build_object('status', 'error', 'code', 'forbidden', 'message', 'Only workspace owners can create invite codes.');
  end if;

  v_code := upper(substr(encode(gen_random_bytes(5), 'hex'), 1, 8));

  insert into public.workspace_invites (workspace_id, code, role, created_by)
  values (p_workspace_id, v_code, p_role, v_uid);

  return jsonb_build_object('status', 'ok', 'code', v_code, 'role', p_role);
end;
$$;

create or replace function public.redeem_workspace_invite(
  p_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_inv public.workspace_invites%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('status', 'error', 'code', 'unauthenticated', 'message', 'Sign in to join workspace.');
  end if;

  select * into v_inv
  from public.workspace_invites
  where code = upper(trim(p_code))
    and expires_at > now();

  if not found then
    return jsonb_build_object('status', 'error', 'code', 'invalid_invite', 'message', 'Invite code not found or expired.');
  end if;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (v_inv.workspace_id, v_uid, v_inv.role)
  on conflict (workspace_id, user_id) do update
    set role = case
      when workspace_members.role = 'owner' then 'owner'
      else excluded.role
    end;

  insert into public.workspace_activity (workspace_id, user_id, event_type, summary)
  values (v_inv.workspace_id, v_uid, 'member_joined', 'Joined workspace via invite code (' || v_inv.role || ')');

  return jsonb_build_object('status', 'ok', 'workspaceId', v_inv.workspace_id, 'role', v_inv.role);
end;
$$;

create or replace function public.get_published_workspace(
  p_workspace_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ws public.workspaces%rowtype;
  v_status text;
begin
  select * into v_ws from public.workspaces where id = p_workspace_id;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  v_status := coalesce(v_ws.current_document->'publishState'->>'status', 'draft');
  if v_status <> 'published' then
    return jsonb_build_object('status', 'not_published');
  end if;

  return jsonb_build_object(
    'status', 'ok',
    'workspaceId', v_ws.id,
    'title', v_ws.title,
    'revision', v_ws.current_revision,
    'document', v_ws.current_document,
    'updatedAt', v_ws.updated_at
  );
end;
$$;

revoke all on function public.create_workspace_invite(uuid, text) from public, anon;
revoke all on function public.redeem_workspace_invite(text) from public, anon;
grant execute on function public.create_workspace_invite(uuid, text) to authenticated;
grant execute on function public.redeem_workspace_invite(text) to authenticated;

revoke all on function public.get_published_workspace(uuid) from public;
grant execute on function public.get_published_workspace(uuid) to anon, authenticated;
