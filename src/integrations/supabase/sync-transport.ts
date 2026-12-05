import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import type {
  CloudContextSnapshot,
  CommitResult,
  OutboxOperation,
  RemoteDeviceStatus,
  WorkspaceContext,
  WorkspaceDocument,
  WorkspaceRole,
} from "@/types/continuity";

export interface AuthoritativeWorkspaceSnapshot {
  workspaceId: string;
  title: string;
  revision: number;
  document: WorkspaceDocument;
  role: WorkspaceRole;
  updatedByDevice?: string;
  updatedAt: string;
  contexts: CloudContextSnapshot[];
  devices: RemoteDeviceStatus[];
}

export async function resolveOrCreatePrimaryCloudWorkspace(
  seedDoc: WorkspaceDocument,
  deviceId: string,
  deviceName: string
): Promise<{ ok: true; workspaceId: string; revision: number } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase not configured" };
  }
  const { data, error } = await supabase.rpc("get_or_create_primary_workspace", {
    p_title: seedDoc.title,
    p_initial_state: seedDoc,
    p_device_id: deviceId,
    p_device_name: deviceName,
  });
  if (error) return { ok: false, error: error.message };
  if (data?.status === "error") return { ok: false, error: data.message ?? data.code };
  return {
    ok: true,
    workspaceId: String(data.workspaceId),
    revision: Number(data.revision ?? 1),
  };
}

export async function ensureCloudSeededWorkspace(
  workspaceId: string,
  seedDoc: WorkspaceDocument,
  deviceId: string,
  deviceName: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase not configured" };
  }
  const { data, error } = await supabase.rpc("create_workspace_with_seed", {
    p_workspace_id: workspaceId,
    p_title: seedDoc.title,
    p_initial_state: seedDoc,
    p_device_id: deviceId,
    p_device_name: deviceName,
  });
  if (error) return { ok: false, error: error.message };
  if (data?.status === "error") return { ok: false, error: data.message ?? data.code };
  return { ok: true };
}

export async function fetchAuthoritativeWorkspace(
  workspaceId: string,
  userId: string
): Promise<{ ok: true; data: AuthoritativeWorkspaceSnapshot } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase not configured" };
  }

  const [wsRes, memberRes, ctxRes, devRes] = await Promise.all([
    supabase
      .from("workspaces")
      .select("id, title, current_document, current_revision, updated_by_device, updated_at")
      .eq("id", workspaceId)
      .maybeSingle(),
    supabase
      .from("workspace_members")
      .select("role")
      .eq("workspace_id", workspaceId)
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("workspace_contexts")
      .select("workspace_id, user_id, device_id, device_name, seq, payload, received_at")
      .eq("workspace_id", workspaceId)
      .eq("user_id", userId),
    supabase
      .from("registered_devices")
      .select(
        "device_id, device_name, last_seen_at, last_reported_pending_docs, last_reported_context_seq, last_reported_context_dirty"
      )
      .eq("user_id", userId),
  ]);

  if (wsRes.error) return { ok: false, error: wsRes.error.message };
  if (!wsRes.data) return { ok: false, error: "Workspace not found in cloud." };

  const role = (memberRes.data?.role as WorkspaceRole | undefined) ?? "viewer";

  const contexts: CloudContextSnapshot[] = (ctxRes.data ?? []).map((row) => ({
    workspaceId: row.workspace_id,
    userId: row.user_id,
    deviceId: row.device_id,
    deviceName: row.device_name,
    seq: Number(row.seq),
    payload: row.payload as WorkspaceContext,
    receivedAt: row.received_at,
  }));

  const devices: RemoteDeviceStatus[] = (devRes.data ?? []).map((d) => ({
    deviceId: d.device_id,
    deviceName: d.device_name,
    lastSeenAt: d.last_seen_at,
    lastReportedPendingDocs: d.last_reported_pending_docs,
    lastReportedContextSeq:
      d.last_reported_context_seq !== null ? Number(d.last_reported_context_seq) : null,
    lastReportedContextDirty: d.last_reported_context_dirty,
  }));

  return {
    ok: true,
    data: {
      workspaceId: wsRes.data.id,
      title: wsRes.data.title,
      revision: Number(wsRes.data.current_revision),
      document: wsRes.data.current_document as WorkspaceDocument,
      role,
      updatedByDevice: wsRes.data.updated_by_device ?? undefined,
      updatedAt: wsRes.data.updated_at,
      contexts,
      devices,
    },
  };
}

export async function commitOperationToCloud(op: OutboxOperation): Promise<CommitResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { status: "error", code: "unconfigured", message: "Supabase not configured." };
  }

  const { data, error } = await supabase.rpc("commit_workspace_revision", {
    p_workspace_id: op.workspaceId,
    p_expected_revision: op.expectedRevision,
    p_state: op.desiredState,
    p_device_id: op.deviceId,
    p_change_summary: op.changeSummary,
    p_operation_id: op.operationId,
    p_request_hash: op.requestHash,
  });

  if (error) {
    return { status: "error", code: "network_or_rpc", message: error.message };
  }

  return data as CommitResult;
}

export async function pushContextToCloud(
  context: WorkspaceContext
): Promise<{ ok: boolean; receivedAt?: string; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase not configured." };
  }

  const { data, error } = await supabase.rpc("upsert_workspace_context", {
    p_workspace_id: context.workspaceId,
    p_device_id: context.deviceId,
    p_device_name: context.deviceName ?? "Browser",
    p_seq: context.seq,
    p_payload: context,
  });

  if (error) return { ok: false, error: error.message };
  if (data?.status === "error") return { ok: false, error: data.message ?? data.code };
  return { ok: true, receivedAt: data?.receivedAt };
}

export async function sendDeviceHeartbeat(params: {
  deviceId: string;
  deviceName: string;
  pendingDocs: number;
  contextSeq: number;
  contextDirty: boolean;
}): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.rpc("heartbeat_device", {
    p_device_id: params.deviceId,
    p_device_name: params.deviceName,
    p_pending_docs: params.pendingDocs,
    p_context_seq: params.contextSeq,
    p_context_dirty: params.contextDirty,
    p_app_version: "0.1.0",
  });
}

export async function fetchCloudRevisionsWithStatus(
  workspaceId: string
): Promise<{ ok: true; data: any[] } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }
  const { data, error } = await supabase
    .from("workspace_revisions")
    .select("id, revision, state, change_summary, device_id, created_at")
    .eq("workspace_id", workspaceId)
    .order("revision", { ascending: false })
    .limit(30);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data ?? [] };
}

export async function fetchCloudRevisions(workspaceId: string) {
  const res = await fetchCloudRevisionsWithStatus(workspaceId);
  return res.ok ? res.data : [];
}

export async function fetchCloudActivityWithStatus(
  workspaceId: string
): Promise<{ ok: true; data: any[] } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }
  const { data, error } = await supabase
    .from("workspace_activity")
    .select("id, event_type, summary, revision, device_id, created_at")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data ?? [] };
}

export async function fetchCloudActivity(workspaceId: string) {
  const res = await fetchCloudActivityWithStatus(workspaceId);
  return res.ok ? res.data : [];
}

export async function probeCloudReachability(): Promise<{
  reachable: boolean;
  latencyMs: number | null;
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { reachable: false, latencyMs: null, error: "Supabase not configured." };
  }
  const t0 = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const { error } = await supabase
      .from("workspaces")
      .select("id", { head: true, count: "exact" })
      .abortSignal(controller.signal);
    const latencyMs = Math.round(performance.now() - t0);
    if (error && /fetch|network|abort/i.test(error.message)) {
      return { reachable: false, latencyMs, error: error.message };
    }
    return { reachable: true, latencyMs };
  } catch (err) {
    return {
      reachable: false,
      latencyMs: null,
      error: err instanceof Error ? err.message : "Network unreachable",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function listCloudWorkspaces(): Promise<
  { id: string; title: string; current_revision: number; updated_at: string; updated_by_device: string | null }[]
> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data } = await supabase
    .from("workspaces")
    .select("id, title, current_revision, updated_at, updated_by_device")
    .order("updated_at", { ascending: false })
    .limit(20);
  return data ?? [];
}

export async function createCloudInvite(
  workspaceId: string,
  role: "editor" | "viewer"
): Promise<{ ok: true; code: string; role: string } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase not configured." };
  }
  const { data, error } = await supabase.rpc("create_workspace_invite", {
    p_workspace_id: workspaceId,
    p_role: role,
  });
  if (error) return { ok: false, error: error.message };
  if (data?.status !== "ok") return { ok: false, error: data?.message ?? data?.code ?? "Failed to create invite" };
  return { ok: true, code: String(data.code), role: String(data.role) };
}

export async function redeemCloudInvite(
  code: string
): Promise<{ ok: true; workspaceId: string; role: string } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase not configured." };
  }
  const { data, error } = await supabase.rpc("redeem_workspace_invite", {
    p_code: code,
  });
  if (error) return { ok: false, error: error.message };
  if (data?.status !== "ok") return { ok: false, error: data?.message ?? data?.code ?? "Invalid invite code" };
  return { ok: true, workspaceId: String(data.workspaceId), role: String(data.role) };
}

export async function fetchPublishedWorkspace(workspaceId: string): Promise<
  | { ok: true; title: string; revision: number; document: WorkspaceDocument; updatedAt: string }
  | { ok: false; error: string }
> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Cloud publication lookup requires Supabase configuration." };
  }
  const { data, error } = await supabase.rpc("get_published_workspace", {
    p_workspace_id: workspaceId,
  });
  if (error) return { ok: false, error: error.message };
  if (data?.status !== "ok") {
    return {
      ok: false,
      error:
        data?.status === "not_published"
          ? "Workspace has not been published yet."
          : "Published snapshot not found.",
    };
  }
  return {
    ok: true,
    title: String(data.title),
    revision: Number(data.revision),
    document: data.document as WorkspaceDocument,
    updatedAt: String(data.updatedAt),
  };
}

export async function setWorkspaceMemberRole(
  workspaceId: string,
  targetUserId: string,
  newRole: WorkspaceRole
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase not configured." };
  }
  const { data, error } = await supabase.rpc("set_workspace_member_role", {
    p_workspace_id: workspaceId,
    p_target_user_id: targetUserId,
    p_new_role: newRole,
  });
  if (error) return { ok: false, error: error.message };
  if (data?.status === "error") return { ok: false, error: data.message ?? data.code };
  return { ok: true };
}
