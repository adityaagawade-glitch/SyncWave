import type { LocalContinuityEventRow, SyncWaveDB } from "@/engine/local-persistence/db";
import { getWorkspaceAdapter } from "@/engine/workspace-adapter/adapters";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import type { WorkspaceContext, WorkspaceDocument } from "@/types/continuity";

export interface ContextCompletenessReport {
  captured: number;
  total: number;
  ratio: number;
  items: { label: string; captured: boolean }[];
}

export interface RecoveryRiskInput {
  pendingOperations: number;
  unsyncedDrafts: number;
  contextCompletenessRatio: number;
  secondsSinceLastCloudCheckpoint: number;
  connectivityAvailable: boolean;
  serverRevision?: number;
  conflictCount?: number;
  cloudError?: string | null;
}

export interface RecoveryRiskReport {
  score: number;
  riskLevel: "low" | "medium" | "high";
  statusLabel: string;
  statusTone: "synced" | "pending" | "local_only" | "warning" | "error";
  headline: string;
  summary: string;
}

export function evaluateContextCompleteness(
  context: WorkspaceContext,
  doc?: WorkspaceDocument
): ContextCompletenessReport {
  const items = doc
    ? getWorkspaceAdapter(doc.workspaceType).getCompletenessItems(doc, context)
    : [
        { label: "Workspace ID", captured: Boolean(context.workspaceId) },
        { label: "Workflow stage", captured: Boolean(context.workflowStage) },
        { label: "Selected widget", captured: context.selection.widgetIds.length > 0 },
        { label: "Formula draft", captured: Boolean(context.formulaScratchpad?.expression?.trim()) },
        { label: "Canvas position", captured: Number.isFinite(context.viewport.zoom) },
        { label: "Active inspector", captured: Boolean(context.selection.inspectorTab) },
        { label: "Publish progress", captured: Boolean(context.publishWizard?.step) },
      ];
  const captured = items.filter((i) => i.captured).length;
  return {
    captured,
    total: items.length,
    ratio: items.length === 0 ? 1 : captured / items.length,
    items,
  };
}

export function computeRecoveryRisk(input: RecoveryRiskInput): RecoveryRiskReport {
  const p = Math.min(1, Math.max(0, input.pendingOperations / 5));
  const d = Math.min(1, Math.max(0, input.unsyncedDrafts / 3));
  const c = Math.min(1, Math.max(0, 1 - input.contextCompletenessRatio));
  const s = Math.min(
    1,
    Math.max(
      0,
      input.secondsSinceLastCloudCheckpoint / 300 + (input.connectivityAvailable ? 0 : 0.35)
    )
  );

  const hasConflict = (input.conflictCount ?? 0) > 0;
  const hasCloudError = Boolean(input.cloudError);
  const noCloudBaseline = input.serverRevision === 0;

  const score = Math.round(35 * p + 25 * d + 25 * c + 15 * s);
  const riskLevel: RecoveryRiskReport["riskLevel"] =
    hasConflict || (!input.connectivityAvailable && (input.pendingOperations > 0 || input.unsyncedDrafts > 0))
      ? "high"
      : score >= 55
      ? "high"
      : score >= 25 || hasCloudError || (noCloudBaseline && (input.pendingOperations > 0 || input.unsyncedDrafts > 0))
      ? "medium"
      : "low";

  if (hasConflict) {
    return {
      score: Math.max(score, 65),
      riskLevel: "high",
      statusLabel: "Conflict requires resolution",
      statusTone: "error",
      headline: "Divergent revisions detected",
      summary: `${input.conflictCount} conflict(s) blocked cloud sync. Open Conflict Resolution before committing further changes.`,
    };
  }

  if (!input.connectivityAvailable) {
    return {
      score,
      riskLevel,
      statusLabel: "Offline · Local protection active",
      statusTone: "warning",
      headline: "Internet connection interrupted",
      summary:
        input.pendingOperations > 0
          ? `${input.pendingOperations} operation(s) preserved locally in IndexedDB and queued until reconnection.`
          : "Offline protection active. Any new edits will queue safely in the local outbox.",
    };
  }

  if (hasCloudError) {
    return {
      score,
      riskLevel: input.pendingOperations > 0 ? "high" : "medium",
      statusLabel: "Cloud sync error · Local work protected",
      statusTone: "warning",
      headline: "Cloud synchronization failed",
      summary: `${input.cloudError} Local edits (${input.pendingOperations} queued) remain safe in IndexedDB.`,
    };
  }

  if (noCloudBaseline && (input.pendingOperations > 0 || input.unsyncedDrafts > 0)) {
    return {
      score,
      riskLevel,
      statusLabel: "Local-only protection · No cloud revision yet",
      statusTone: "pending",
      headline: "Protected locally, awaiting initial cloud revision",
      summary: `${input.pendingOperations} queued commit(s) and ${input.unsyncedDrafts} draft(s) are saved locally; cloud revision is still #0.`,
    };
  }

  if (input.pendingOperations > 0 || input.unsyncedDrafts > 0) {
    return {
      score,
      riskLevel,
      statusLabel: "Local protection active · Cloud sync pending",
      statusTone: "pending",
      headline: "Unsynchronized work detected",
      summary: `${input.pendingOperations} queued commit(s) and ${input.unsyncedDrafts} draft(s) are protected locally while cloud sync runs.`,
    };
  }

  if (noCloudBaseline) {
    return {
      score,
      riskLevel: "medium",
      statusLabel: "Local-only recovery available",
      statusTone: "local_only",
      headline: "Local checkpoints protected · Cloud revision #0",
      summary: "Work is saved in browser IndexedDB, with no committed cloud revision baseline recorded yet.",
    };
  }

  return {
    score,
    riskLevel,
    statusLabel: "Protected and synced",
    statusTone: "synced",
    headline: "Workspace protected & synchronized",
    summary: "All committed changes and active context checkpoints match the latest cloud revision.",
  };
}

export async function recordContinuityEvent(
  database: SyncWaveDB,
  input: Omit<LocalContinuityEventRow, "id" | "createdAt"> & { userId?: string | null }
): Promise<LocalContinuityEventRow> {
  const row: LocalContinuityEventRow = {
    id: crypto.randomUUID(),
    workspaceId: input.workspaceId,
    deviceId: input.deviceId,
    eventType: input.eventType,
    riskLevel: input.riskLevel,
    summary: input.summary,
    eventData: input.eventData,
    resolvedAt: input.resolvedAt,
    createdAt: new Date().toISOString(),
  };

  await database.continuityEvents.put(row);

  // Retain most recent 40 events per workspace locally
  const all = await database.continuityEvents
    .where("workspaceId")
    .equals(input.workspaceId)
    .sortBy("createdAt");
  if (all.length > 40) {
    const pruneIds = all.slice(0, all.length - 40).map((e) => e.id);
    await database.continuityEvents.bulkDelete(pruneIds);
  }

  if (input.userId && isSupabaseConfigured && supabase && navigator.onLine) {
    void supabase.from("continuity_events").insert({
      id: row.id,
      workspace_id: row.workspaceId,
      user_id: input.userId,
      device_id: row.deviceId,
      event_type: row.eventType,
      risk_level: row.riskLevel,
      event_data: { summary: row.summary, ...(row.eventData ?? {}) },
    });
  }

  return row;
}

export async function listContinuityEvents(
  database: SyncWaveDB,
  workspaceId: string
): Promise<LocalContinuityEventRow[]> {
  const rows = await database.continuityEvents
    .where("workspaceId")
    .equals(workspaceId)
    .sortBy("createdAt");
  return rows.reverse();
}
