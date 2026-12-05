import Dexie, { type Table } from "dexie";
import {
  WorkspaceContextSchema,
  WorkspaceDocumentSchema,
  type CheckpointRecord,
  type ConflictRecord,
  type ContextSyncMeta,
  type OutboxOperation,
  type WorkspaceContext,
  type WorkspaceDocument,
} from "@/types/continuity";

export interface LocalWorkspaceRow {
  workspaceId: string;
  document: WorkspaceDocument;
  localRevision: number;
  serverRevision: number;
  updatedAt: number;
  lastWriteLatencyMs?: number;
}

export interface LocalContextRow {
  key: string; // `${workspaceId}::${deviceId}`
  workspaceId: string;
  deviceId: string;
  context: WorkspaceContext;
  updatedAt: number;
}

export interface DeviceMetadataRow {
  deviceId: string;
  deviceName: string;
  createdAt: number;
  lastSeenAt: string;
}

export interface MetaRow {
  key: string;
  value: unknown;
}

export interface CorruptRecordRow {
  id: string;
  table: string;
  rawPayload: unknown;
  reason: string;
  quarantinedAt: number;
}

export interface LocalActionLedgerRow {
  id: string;
  workspaceId: string;
  deviceId: string;
  actionType: string;
  status:
    | "not_started"
    | "in_progress"
    | "completed"
    | "failed"
    | "awaiting_confirmation"
    | "unknown";
  currentStep: number;
  steps: {
    id: string;
    name: string;
    status: "pending" | "running" | "completed" | "failed" | "unknown";
    completedAt?: string;
    error?: string;
  }[];
  idempotencyKey: string;
  externalReference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocalContinuityEventRow {
  id: string;
  workspaceId: string;
  deviceId: string;
  eventType:
    | "NETWORK_INTERRUPTED"
    | "NETWORK_RECONNECTED"
    | "UNSYNCED_DRAFT_DETECTED"
    | "CHECKPOINT_INCOMPLETE"
    | "SYNC_FAILURE"
    | "CONFLICT_DETECTED"
    | "DEVICE_REVOKED"
    | "RECOVERY_COMPLETED";
  riskLevel: "low" | "medium" | "high";
  summary: string;
  eventData?: Record<string, unknown>;
  resolvedAt?: string;
  createdAt: string;
}

export class SyncWaveDB extends Dexie {
  workspaces!: Table<LocalWorkspaceRow, string>;
  snapshots!: Table<CheckpointRecord, string>;
  outbox!: Table<OutboxOperation, string>;
  conflicts!: Table<ConflictRecord, string>;
  contexts!: Table<LocalContextRow, string>;
  contextSync!: Table<ContextSyncMeta, string>;
  deviceMetadata!: Table<DeviceMetadataRow, string>;
  meta!: Table<MetaRow, string>;
  corrupt!: Table<CorruptRecordRow, string>;
  actionLedger!: Table<LocalActionLedgerRow, string>;
  continuityEvents!: Table<LocalContinuityEventRow, string>;

  constructor(name = "syncwave-continuity-v1") {
    super(name);
    this.version(1).stores({
      workspaces: "workspaceId, updatedAt",
      snapshots: "id, workspaceId, kind, revision, createdAt",
      outbox: "operationId, workspaceId, status, logicalOrder, createdAt",
      conflicts: "id, workspaceId, operationId, resolved, createdAt",
      contexts: "key, workspaceId, deviceId, updatedAt",
      contextSync: "workspaceId",
      deviceMetadata: "deviceId",
      meta: "key",
      corrupt: "id, table, quarantinedAt",
    });
    this.version(2).stores({
      workspaces: "workspaceId, updatedAt",
      snapshots: "id, workspaceId, kind, revision, createdAt",
      outbox: "operationId, workspaceId, status, logicalOrder, createdAt",
      conflicts: "id, workspaceId, operationId, resolved, createdAt",
      contexts: "key, workspaceId, deviceId, updatedAt",
      contextSync: "workspaceId",
      deviceMetadata: "deviceId",
      meta: "key",
      corrupt: "id, table, quarantinedAt",
      actionLedger: "id, workspaceId, status, updatedAt",
      continuityEvents: "id, workspaceId, eventType, createdAt",
    });
    // Release open IDB handle gracefully if another tab upgrades the schema
    this.on("versionchange", () => {
      this.close();
    });
  }
}

export const db = new SyncWaveDB();

const MAX_LOCAL_CHECKPOINTS = 50;

export async function quarantineCorruptRecord(
  database: SyncWaveDB,
  table: string,
  rawPayload: unknown,
  reason: string
): Promise<void> {
  await database.corrupt.put({
    id: crypto.randomUUID(),
    table,
    rawPayload,
    reason,
    quarantinedAt: Date.now(),
  });
}

export async function loadValidatedWorkspace(
  database: SyncWaveDB,
  workspaceId: string
): Promise<LocalWorkspaceRow | null> {
  const row = await database.workspaces.get(workspaceId);
  if (!row) return null;
  const parsed = WorkspaceDocumentSchema.safeParse(row.document);
  if (!parsed.success) {
    await quarantineCorruptRecord(
      database,
      "workspaces",
      row,
      parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")
    );
    await database.workspaces.delete(workspaceId);
    // Fallback to latest valid snapshot if available
    const snaps = await database.snapshots
      .where("workspaceId")
      .equals(workspaceId)
      .reverse()
      .sortBy("createdAt");
    for (const snap of snaps) {
      const validSnap = WorkspaceDocumentSchema.safeParse(snap.document);
      if (validSnap.success) {
        const recovered: LocalWorkspaceRow = {
          workspaceId,
          document: validSnap.data,
          localRevision: snap.revision,
          serverRevision: snap.cloudAcknowledged ? snap.revision : 0,
          updatedAt: snap.createdAt,
        };
        await database.workspaces.put(recovered);
        return recovered;
      }
    }
    return null;
  }
  return { ...row, document: parsed.data };
}

export async function loadValidatedContext(
  database: SyncWaveDB,
  workspaceId: string,
  deviceId: string
): Promise<WorkspaceContext | null> {
  const key = `${workspaceId}::${deviceId}`;
  const row = await database.contexts.get(key);
  if (!row) return null;
  const parsed = WorkspaceContextSchema.safeParse(row.context);
  if (!parsed.success) {
    await quarantineCorruptRecord(
      database,
      "contexts",
      row,
      parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")
    );
    await database.contexts.delete(key);
    return null;
  }
  return parsed.data;
}

export async function commitContextLocally(
  database: SyncWaveDB,
  context: WorkspaceContext
): Promise<{ latencyMs: number; meta: ContextSyncMeta }> {
  const t0 = performance.now();
  const parsed = WorkspaceContextSchema.parse(context);
  const key = `${parsed.workspaceId}::${parsed.deviceId}`;

  const meta = await database.transaction(
    "rw",
    database.contexts,
    database.contextSync,
    async () => {
      const existingMeta = await database.contextSync.get(parsed.workspaceId);
      const nextSeq = Math.max((existingMeta?.contextSeq ?? 0) + 1, parsed.seq);
      const nextContext: WorkspaceContext = {
        ...parsed,
        seq: nextSeq,
        updatedAtIso: new Date().toISOString(),
      };
      await database.contexts.put({
        key,
        workspaceId: parsed.workspaceId,
        deviceId: parsed.deviceId,
        context: nextContext,
        updatedAt: Date.now(),
      });
      const nextMeta: ContextSyncMeta = {
        workspaceId: parsed.workspaceId,
        deviceId: parsed.deviceId,
        contextSeq: nextSeq,
        lastAcknowledgedContextSeq: existingMeta?.lastAcknowledgedContextSeq ?? 0,
        contextDirty: true,
        lastSyncedAt: existingMeta?.lastSyncedAt ?? null,
        lastError: existingMeta?.lastError ?? null,
      };
      await database.contextSync.put(nextMeta);
      return nextMeta;
    }
  );

  return { latencyMs: Math.round((performance.now() - t0) * 100) / 100, meta };
}

export async function pruneBoundedSnapshots(
  database: SyncWaveDB,
  workspaceId: string,
  maxCount = MAX_LOCAL_CHECKPOINTS
): Promise<void> {
  const all = await database.snapshots.where("workspaceId").equals(workspaceId).sortBy("createdAt");
  if (all.length <= maxCount) return;

  const outboxOps = await database.outbox.where("workspaceId").equals(workspaceId).toArray();
  const conflicts = await database.conflicts
    .where("workspaceId")
    .equals(workspaceId)
    .filter((c) => !c.resolved)
    .toArray();

  const protectedRevs = new Set<number>();
  for (const op of outboxOps) protectedRevs.add(op.expectedRevision);
  for (const c of conflicts) {
    protectedRevs.add(c.baseRevision);
    protectedRevs.add(c.remoteRevision);
  }

  const removable = all
    .slice(0, all.length - maxCount)
    .filter((s) => !protectedRevs.has(s.revision));

  if (removable.length > 0) {
    await database.snapshots.bulkDelete(removable.map((r) => r.id));
  }
}

export async function saveDocumentCommitTransaction(
  database: SyncWaveDB,
  params: {
    workspaceId: string;
    document: WorkspaceDocument;
    localRevision: number;
    serverRevision: number;
    operation?: OutboxOperation;
    checkpointReason: string;
    deviceId: string;
    cloudAcknowledged?: boolean;
  }
): Promise<{ latencyMs: number }> {
  const t0 = performance.now();
  const validDoc = WorkspaceDocumentSchema.parse(params.document);

  await database.transaction(
    "rw",
    database.workspaces,
    database.snapshots,
    database.outbox,
    async () => {
      await database.workspaces.put({
        workspaceId: params.workspaceId,
        document: validDoc,
        localRevision: params.localRevision,
        serverRevision: params.serverRevision,
        updatedAt: Date.now(),
      });

      await database.snapshots.put({
        id: crypto.randomUUID(),
        workspaceId: params.workspaceId,
        kind: params.cloudAcknowledged ? "cloud_revision" : "local_checkpoint",
        revision: params.localRevision,
        deviceId: params.deviceId,
        reason: params.checkpointReason,
        cloudAcknowledged: Boolean(params.cloudAcknowledged),
        document: validDoc,
        createdAt: Date.now(),
      });

      if (params.operation) {
        await database.outbox.put(params.operation);
      }
    }
  );

  await pruneBoundedSnapshots(database, params.workspaceId);
  const latencyMs = Math.round((performance.now() - t0) * 100) / 100;
  await database.workspaces.update(params.workspaceId, { lastWriteLatencyMs: latencyMs });
  return { latencyMs };
}

export async function requestPersistentStorage(): Promise<{
  supported: boolean;
  persisted: boolean;
}> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) {
    return { supported: false, persisted: false };
  }
  try {
    const persisted = await navigator.storage.persist();
    return { supported: true, persisted };
  } catch {
    return { supported: true, persisted: false };
  }
}

export async function exportLocalWorkspaceBundle(
  database: SyncWaveDB,
  workspaceId: string
): Promise<string> {
  const [workspace, snapshots, outbox, conflicts, contexts, contextSync, corrupt] =
    await Promise.all([
      database.workspaces.get(workspaceId),
      database.snapshots.where("workspaceId").equals(workspaceId).toArray(),
      database.outbox.where("workspaceId").equals(workspaceId).toArray(),
      database.conflicts.where("workspaceId").equals(workspaceId).toArray(),
      database.contexts.where("workspaceId").equals(workspaceId).toArray(),
      database.contextSync.get(workspaceId),
      database.corrupt.toArray(),
    ]);

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      workspace,
      snapshots,
      outbox,
      conflicts,
      contexts,
      contextSync,
      corruptCount: corrupt.length,
    },
    null,
    2
  );
}
