-- SyncWave Phase 2 / Part 3: Continuity Guardian Events & Action Ledger Tables
-- Follows strict RLS using public.is_workspace_member and role checks

create table if not exists public.continuity_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  event_type text not null check (
    event_type in (
      'NETWORK_INTERRUPTED',
      'NETWORK_RECONNECTED',
      'UNSYNCED_DRAFT_DETECTED',
      'CHECKPOINT_INCOMPLETE',
      'SYNC_FAILURE',
      'CONFLICT_DETECTED',
      'DEVICE_REVOKED',
      'RECOVERY_COMPLETED'
    )
  ),
  risk_level text not null check (risk_level in ('low', 'medium', 'high')),
  event_data jsonb not null default '{}'::jsonb,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_continuity_events_ws on public.continuity_events(workspace_id, created_at desc);
create index if not exists idx_continuity_events_user on public.continuity_events(user_id, created_at desc);

alter table public.continuity_events enable row level security;
revoke all on public.continuity_events from anon;
grant select, insert, update on public.continuity_events to authenticated;

drop policy if exists "continuity_events_select_member" on public.continuity_events;
create policy "continuity_events_select_member"
  on public.continuity_events for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

drop policy if exists "continuity_events_insert_self_member" on public.continuity_events;
create policy "continuity_events_insert_self_member"
  on public.continuity_events for insert
  to authenticated
  with check (user_id = auth.uid() and public.is_workspace_member(workspace_id));

drop policy if exists "continuity_events_update_self_member" on public.continuity_events;
create policy "continuity_events_update_self_member"
  on public.continuity_events for update
  to authenticated
  using (user_id = auth.uid() and public.is_workspace_member(workspace_id))
  with check (user_id = auth.uid() and public.is_workspace_member(workspace_id));

create table if not exists public.action_ledger (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  action_type text not null,
  status text not null check (
    status in (
      'not_started',
      'in_progress',
      'completed',
      'failed',
      'awaiting_confirmation',
      'unknown'
    )
  ),
  current_step integer not null default 1 check (current_step >= 1),
  steps jsonb not null default '[]'::jsonb,
  idempotency_key uuid not null,
  external_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

drop trigger if exists trg_action_ledger_updated_at on public.action_ledger;
create trigger trg_action_ledger_updated_at
  before update on public.action_ledger
  for each row execute function public.set_updated_at();

create index if not exists idx_action_ledger_ws on public.action_ledger(workspace_id, updated_at desc);

alter table public.action_ledger enable row level security;
revoke all on public.action_ledger from anon;
grant select, insert, update on public.action_ledger to authenticated;

drop policy if exists "action_ledger_select_member" on public.action_ledger;
create policy "action_ledger_select_member"
  on public.action_ledger for select
  to authenticated
  using (public.is_workspace_member(workspace_id));

-- Only owner/editor may record or advance side-effecting workspace actions
drop policy if exists "action_ledger_insert_editor_or_owner" on public.action_ledger;
create policy "action_ledger_insert_editor_or_owner"
  on public.action_ledger for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.workspace_members m
      where m.workspace_id = action_ledger.workspace_id
        and m.user_id = auth.uid()
        and m.role in ('owner', 'editor')
    )
  );

drop policy if exists "action_ledger_update_editor_or_owner" on public.action_ledger;
create policy "action_ledger_update_editor_or_owner"
  on public.action_ledger for update
  to authenticated
  using (
    exists (
      select 1 from public.workspace_members m
      where m.workspace_id = action_ledger.workspace_id
        and m.user_id = auth.uid()
        and m.role in ('owner', 'editor')
    )
  )
  with check (
    exists (
      select 1 from public.workspace_members m
      where m.workspace_id = action_ledger.workspace_id
        and m.user_id = auth.uid()
        and m.role in ('owner', 'editor')
    )
  );
