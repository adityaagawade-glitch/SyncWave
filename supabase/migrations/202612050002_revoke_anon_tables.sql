-- Revoke direct anon table visibility from GraphQL/REST schemas
revoke all on public.workspaces from anon;
revoke all on public.workspace_members from anon;
revoke all on public.workspace_revisions from anon;
revoke all on public.workspace_contexts from anon;
revoke all on public.registered_devices from anon;
revoke all on public.workspace_activity from anon;
revoke all on public.workspace_operations from anon;
