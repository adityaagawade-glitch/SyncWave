-- Harden get_published_workspace so private/workspace-scoped publications require membership
create or replace function public.get_published_workspace(
  p_workspace_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_ws public.workspaces%rowtype;
  v_status text;
  v_access text;
begin
  select * into v_ws from public.workspaces where id = p_workspace_id;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  v_status := coalesce(v_ws.current_document->'publishState'->>'status', 'draft');
  if v_status <> 'published' then
    return jsonb_build_object('status', 'not_published');
  end if;

  v_access := coalesce(v_ws.current_document->'publishState'->>'accessLevel', 'workspace');
  if v_access <> 'link' then
    if v_uid is null or not exists (
      select 1 from public.workspace_members m
      where m.workspace_id = p_workspace_id and m.user_id = v_uid
    ) then
      return jsonb_build_object('status', 'forbidden');
    end if;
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
