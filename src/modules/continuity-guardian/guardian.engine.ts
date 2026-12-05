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
}

export interface RecoveryRiskReport {
  score: number;
  riskLevel: "low" | "medium" | "high";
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

  const score = Math.round(35 * p + 25 * d + 25 * c + 15 * s);
  const riskLevel: RecoveryRiskReport["riskLevel"] =
    !input.connectivityAvailable && (input.pendingOperations > 0 || input.unsyncedDrafts > 0)
      ? "high"
      : score >= 55
      ? "high"
      : score >= 25
      ? "medium"
      : "low";

  if (!input.connectivityAvailable) {
    return {
      score,
      riskLevel,
      headline: "Internet connection interrupted",
      summary:
        input.pendingOperations > 0
          ? `${input.pendingOperations} operation(s) preserved locally in IndexedDB and queued until reconnection.`
          : "Offline protection active. Any new edits will queue safely in the local outbox.",
    };
  }

  if (input.pendingOperations > 0 || input.unsyncedDrafts > 0) {
    return {
      score,
      riskLevel,
      headline: "Unsynchronized work detected",
      summary: `${input.pendingOperations} queued commit(s) and ${input.unsyncedDrafts} draft(s) are protected locally while cloud sync runs.`,
    };
  }

  return {
    score,
    riskLevel,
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
