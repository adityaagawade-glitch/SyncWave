# SyncWave — Database & Security Design

Migration: [`supabase/migrations/202612050001_syncwave_core.sql`](../supabase/migrations/202612050001_syncwave_core.sql)

## Tables
1. `workspaces`: Current JSON document, `current_revision`, `updated_by_device`, payload size <= 512 KiB.
2. `workspace_members`: Authoritative `(workspace_id, user_id, role)` (`owner | editor | viewer`).
3. `workspace_revisions`: Immutable revision history with `UNIQUE (workspace_id, revision)`.
4. `workspace_contexts`: Latest per-device context `(workspace_id, user_id, device_id)` with monotonic `seq` and server `received_at`.
5. `registered_devices`: Device identity, `last_seen_at`, and last-reported pending counts.
6. `workspace_activity`: Auditable revision/workspace events.
7. `workspace_operations`: Idempotency ledger keyed by `UNIQUE (user_id, operation_id)` and `request_hash`.

## Security Invariants
- RLS enabled on all 7 tables using `TO authenticated` and `(select auth.uid())`.
- Direct client writes to `workspaces`, `workspace_members`, `workspace_revisions`, `workspace_activity`, `workspace_operations`, and `workspace_contexts` are denied by RLS.
- All mutations run through `SECURITY DEFINER` RPCs with `SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC, anon`, and explicit `auth.uid()` + role checks.
