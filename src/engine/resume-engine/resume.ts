import {
  validateAndAdaptContext,
  type ValidationEnvironment,
} from "@/engine/context-validator/validator";
import type {
  CloudContextSnapshot,
  DevicePendingItem,
  RemoteDeviceStatus,
  ResumePlan,
  WorkspaceContext,
  WorkspaceDocument,
} from "@/types/continuity";

export interface ResumeEngineInput {
  document: WorkspaceDocument;
  currentDeviceId: string;
  localContext: WorkspaceContext | null;
  localContextAckSeq: number;
  cloudContexts: CloudContextSnapshot[];
  remoteDevices: RemoteDeviceStatus[];
  environment: ValidationEnvironment;
}

export interface ResumeEngineResult {
  plan: ResumePlan;
  resolvedContext: WorkspaceContext | null;
  recomputedFormula: { ok: boolean; value?: number; error?: string } | null;
}

/**
 * Deterministic context candidate selection and ResumePlan builder.
 * Never trusts client wall-clock timestamps for cross-device ordering;
 * uses server received_at + monotonic per-device seq.
 */
export function computeResumePlan(input: ResumeEngineInput): ResumeEngineResult {
  const {
    document,
    currentDeviceId,
    localContext,
    localContextAckSeq,
    cloudContexts,
    remoteDevices,
    environment,
  } = input;

  interface Candidate {
    context: WorkspaceContext;
    syncedToCloud: boolean;
    receivedAtMs: number;
    receivedAtIso?: string;
    seq: number;
    deviceId: string;
    deviceName: string;
  }

  const candidates: Candidate[] = [];

  for (const c of cloudContexts) {
    const ms = Date.parse(c.receivedAt);
    candidates.push({
      context: c.payload,
      syncedToCloud: true,
      receivedAtMs: Number.isFinite(ms) ? ms : 0,
      receivedAtIso: c.receivedAt,
      seq: c.seq,
      deviceId: c.deviceId,
      deviceName: c.deviceName ?? c.payload.deviceName ?? c.deviceId.slice(0, 8),
    });
  }

  if (localContext) {
    const hasUnsyncedLocalSeq = localContext.seq > localContextAckSeq;
    const cloudMatch = cloudContexts.find((c) => c.deviceId === currentDeviceId);
    if (hasUnsyncedLocalSeq || !cloudMatch) {
      candidates.push({
        context: localContext,
        syncedToCloud: !hasUnsyncedLocalSeq && Boolean(cloudMatch),
        receivedAtMs: Number.MAX_SAFE_INTEGER, // Local device's own unacknowledged work takes local precedence
        receivedAtIso: cloudMatch?.receivedAt,
        seq: localContext.seq,
        deviceId: currentDeviceId,
        deviceName: localContext.deviceName ?? "This Device",
      });
    }
  }

  // Deterministic sort: unsynced local-device candidate first if higher seq, else server received_at desc, then seq desc, then deviceId asc
  candidates.sort((a, b) => {
    if (a.receivedAtMs !== b.receivedAtMs) return b.receivedAtMs - a.receivedAtMs;
    if (a.seq !== b.seq) return b.seq - a.seq;
    return a.deviceId.localeCompare(b.deviceId);
  });

  const pendingElsewhere: DevicePendingItem[] = remoteDevices
    .filter((d) => d.deviceId !== currentDeviceId)
    .map((d) => {
      const hasDocPending = typeof d.lastReportedPendingDocs === "number" && d.lastReportedPendingDocs > 0;
      const hasCtxPending = d.lastReportedContextDirty === true;
      let message: string;
      if (d.lastReportedPendingDocs === null && d.lastReportedContextDirty === null) {
        message = `${d.deviceName} was last seen at ${new Date(d.lastSeenAt).toLocaleTimeString()}; its current pending changes are unknown.`;
      } else if (hasDocPending || hasCtxPending) {
        message = `${d.deviceName} last reported ${d.lastReportedPendingDocs ?? 0} pending document change(s)${hasCtxPending ? " and 1 unsynchronized context update" : ""}. Those changes remain on that device until it reconnects.`;
      } else {
        message = `${d.deviceName} was last seen with no reported pending changes.`;
      }
      return {
        deviceId: d.deviceId,
        deviceName: d.deviceName,
        lastSeenAt: d.lastSeenAt,
        lastReportedPendingDocs: d.lastReportedPendingDocs,
        lastReportedContextSeq: d.lastReportedContextSeq,
        lastReportedContextDirty: d.lastReportedContextDirty,
        message,
      };
    });

  const chosen = candidates[0];
  if (!chosen) {
    return {
      plan: {
        selectedContextSyncedToCloud: false,
        isStaleContext: false,
        applied: [],
        adapted: [],
        dropped: [],
        warnings: [],
        pendingElsewhere,
      },
      resolvedContext: null,
      recomputedFormula: null,
    };
  }

  const validation = validateAndAdaptContext(document, chosen.context, environment);

  if (!chosen.syncedToCloud) {
    validation.warnings.unshift({
      code: "LOCAL_ONLY_CONTEXT",
      category: "sync",
      field: "context",
      label: "Local-only context",
      message: "Restored from local IndexedDB on this device; this context snapshot has not yet reached the cloud.",
      status: "warning",
    });
  }

  return {
    plan: {
      selectedContextDeviceId: chosen.deviceId,
      selectedContextDeviceName: chosen.deviceName,
      selectedContextSyncedToCloud: chosen.syncedToCloud,
      selectedContextReceivedAt: chosen.receivedAtIso,
      isStaleContext: validation.isStaleContext,
      applied: validation.applied,
      adapted: validation.adapted,
      dropped: validation.dropped,
      warnings: validation.warnings,
      pendingElsewhere,
    },
    resolvedContext: validation.adaptedContext,
    recomputedFormula: validation.recomputedFormula,
  };
}
