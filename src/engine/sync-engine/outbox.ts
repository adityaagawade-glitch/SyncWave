import type { SyncWaveDB } from "@/engine/local-persistence/db";
import type { OutboxOperation, WorkspaceDocument } from "@/types/continuity";

/**
 * Deterministic FNV-1a 64-bit-like hex hash over canonical JSON payload.
 * Pure TypeScript so it runs synchronously in browsers and Vitest without SubtleCrypto async quirks.
 */
export function computeRequestHash(
  workspaceId: string,
  expectedRevision: number,
  state: WorkspaceDocument
): string {
  const canonical = JSON.stringify({ workspaceId, expectedRevision, state });
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < canonical.length; i++) {
    const c = canonical.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, "0") +
    (h2 >>> 0).toString(16).padStart(8, "0")
  );
}

/**
 * Queues a document commit into Dexie outbox.
 * Coalesces multiple unsent `queued` / `retry_wait` edits while preserving the oldest baseState/expectedRevision.
 * Never mutates an operation that is already `sending` (frozen operationId + payload).
 */
export async function enqueueOrCoalesceOutbox(
  database: SyncWaveDB,
  params: {
    workspaceId: string;
    expectedRevision: number;
    baseState: WorkspaceDocument;
    desiredState: WorkspaceDocument;
    changeSummary: string;
    deviceId: string;
  }
): Promise<OutboxOperation> {
  return database.transaction("rw", database.outbox, async () => {
    const existing = await database.outbox
      .where("workspaceId")
      .equals(params.workspaceId)
      .sortBy("logicalOrder");

    const sending = existing.find((op) => op.status === "sending");
    const coalesceTarget = existing.find(
      (op) => op.status === "queued" || op.status === "retry_wait"
    );

    if (coalesceTarget && !sending) {
      const updated: OutboxOperation = {
        ...coalesceTarget,
        desiredState: params.desiredState,
        changeSummary: params.changeSummary,
        status: "queued",
        requestHash: computeRequestHash(
          params.workspaceId,
          coalesceTarget.expectedRevision,
          params.desiredState
        ),
      };
      await database.outbox.put(updated);
      return updated;
    }

    // If a sending op exists, hold follow-up edits as a separate queued operation
    const maxOrder = existing.reduce((m, op) => Math.max(m, op.logicalOrder), 0);
    const op: OutboxOperation = {
      operationId: crypto.randomUUID(),
      workspaceId: params.workspaceId,
      expectedRevision: params.expectedRevision,
      baseState: params.baseState,
      desiredState: params.desiredState,
      changeSummary: params.changeSummary,
      deviceId: params.deviceId,
      logicalOrder: maxOrder + 1,
      status: "queued",
      attempts: 0,
      nextRetryAt: null,
      lastError: null,
      requestHash: computeRequestHash(
        params.workspaceId,
        params.expectedRevision,
        params.desiredState
      ),
      createdAt: Date.now(),
    };
    await database.outbox.put(op);
    return op;
  });
}

/**
 * Multi-tab sync leader lock via Web Locks API when available,
 * falling back to immediate execution if unsupported.
 */
export async function withSyncLeaderLock<T>(
  workspaceId: string,
  fn: () => Promise<T>
): Promise<{ acquired: boolean; result?: T }> {
  const nav = typeof navigator !== "undefined" ? navigator : undefined;
  const locks = (nav as Navigator & { locks?: { request: Function } } | undefined)?.locks;
  if (locks && typeof locks.request === "function") {
    let executed = false;
    let out: T | undefined;
    await locks.request(
      `syncwave-sync-${workspaceId}`,
      { ifAvailable: true },
      async (lock: unknown) => {
        if (!lock) return;
        executed = true;
        out = await fn();
      }
    );
    return { acquired: executed, result: out };
  }
  const result = await fn();
  return { acquired: true, result };
}
