import type { LocalActionLedgerRow, SyncWaveDB } from "@/engine/local-persistence/db";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

const PUBLISH_STEP_NAMES = [
  "Review dashboard",
  "Validate data",
  "Configure access",
  "Submit publication",
] as const;

export interface SafeResumeGuidance {
  requiresVerification: boolean;
  completedCount: number;
  totalSteps: number;
  nextStepName: string;
  message: string;
}

function buildActionId(workspaceId: string): string {
  return `publish::${workspaceId}`;
}

async function syncLedgerToCloud(row: LocalActionLedgerRow, userId?: string | null) {
  if (!userId || !isSupabaseConfigured || !supabase || !navigator.onLine) return;
  await supabase.from("action_ledger").upsert(
    {
      workspace_id: row.workspaceId,
      user_id: userId,
      device_id: row.deviceId,
      action_type: row.actionType,
      status: row.status,
      current_step: row.currentStep,
      steps: row.steps,
      idempotency_key: row.idempotencyKey,
      external_reference: row.externalReference ?? null,
    },
    { onConflict: "user_id,idempotency_key" }
  );
}

export async function loadOrCreatePublishAction(
  database: SyncWaveDB,
  workspaceId: string,
  deviceId: string,
  wizardStep: 1 | 2 | 3 | 4,
  isPublished: boolean
): Promise<LocalActionLedgerRow> {
  const id = buildActionId(workspaceId);
  const existing = await database.actionLedger.get(id);
  if (existing) return existing;

  const nowIso = new Date().toISOString();
  const row: LocalActionLedgerRow = {
    id,
    workspaceId,
    deviceId,
    actionType: "publish_dashboard",
    status: isPublished ? "completed" : wizardStep > 1 ? "in_progress" : "not_started",
    currentStep: isPublished ? 4 : wizardStep,
    steps: PUBLISH_STEP_NAMES.map((name, idx) => ({
      id: `step-${idx + 1}`,
      name,
      status: isPublished || idx + 1 < wizardStep ? "completed" : "pending",
      completedAt: isPublished || idx + 1 < wizardStep ? nowIso : undefined,
    })),
    idempotencyKey: crypto.randomUUID(),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  await database.actionLedger.put(row);
  return row;
}

export async function recordPublishStepProgress(
  database: SyncWaveDB,
  workspaceId: string,
  deviceId: string,
  targetStep: 1 | 2 | 3 | 4,
  userId?: string | null
): Promise<LocalActionLedgerRow> {
  const existing = await loadOrCreatePublishAction(
    database,
    workspaceId,
    deviceId,
    targetStep,
    false
  );
  const nowIso = new Date().toISOString();
  const steps = existing.steps.map((step, idx) => {
    const stepNum = idx + 1;
    if (stepNum < targetStep) {
      return {
        ...step,
        status: "completed" as const,
        completedAt: step.completedAt ?? nowIso,
      };
    }
    return step;
  });

  const updated: LocalActionLedgerRow = {
    ...existing,
    deviceId,
    currentStep: targetStep,
    status: existing.status === "unknown" ? "unknown" : "in_progress",
    steps,
    updatedAt: nowIso,
  };

  await database.actionLedger.put(updated);
  void syncLedgerToCloud(updated, userId);
  return updated;
}

export async function recordPublishSubmissionOutcome(
  database: SyncWaveDB,
  workspaceId: string,
  deviceId: string,
  outcome: "completed" | "failed" | "unknown",
  errorMessage?: string,
  userId?: string | null
): Promise<LocalActionLedgerRow> {
  const existing = await loadOrCreatePublishAction(database, workspaceId, deviceId, 4, false);
  const nowIso = new Date().toISOString();
  const steps = existing.steps.map((step, idx) => {
    if (idx < 3) {
      return {
        ...step,
        status: "completed" as const,
        completedAt: step.completedAt ?? nowIso,
      };
    }
    return {
      ...step,
      status: outcome,
      completedAt: outcome === "completed" ? nowIso : undefined,
      error: errorMessage,
    };
  });

  const updated: LocalActionLedgerRow = {
    ...existing,
    deviceId,
    currentStep: 4,
    status: outcome === "unknown" ? "awaiting_confirmation" : outcome,
    steps,
    updatedAt: nowIso,
  };

  await database.actionLedger.put(updated);
  void syncLedgerToCloud(updated, userId);
  return updated;
}

export function getSafeResumeGuidance(action: LocalActionLedgerRow): SafeResumeGuidance {
  const completedCount = action.steps.filter((s) => s.status === "completed").length;
  const unknownStep = action.steps.find((s) => s.status === "unknown");

  if (unknownStep || action.status === "unknown" || action.status === "awaiting_confirmation") {
    return {
      requiresVerification: true,
      completedCount,
      totalSteps: action.steps.length,
      nextStepName: unknownStep?.name ?? "Submit publication",
      message:
        "Safe continuation required: verify publication status before retrying to prevent duplicate submission.",
    };
  }

  if (action.status === "completed") {
    return {
      requiresVerification: false,
      completedCount: action.steps.length,
      totalSteps: action.steps.length,
      nextStepName: "Published",
      message: "All publishing steps completed and verified.",
    };
  }

  const nextStep = action.steps.find((s) => s.status !== "completed");
  return {
    requiresVerification: false,
    completedCount,
    totalSteps: action.steps.length,
    nextStepName: nextStep?.name ?? PUBLISH_STEP_NAMES[action.currentStep - 1] ?? "Review",
    message: `Resume safely from step ${action.currentStep} of ${action.steps.length} without repeating completed steps.`,
  };
}
