import { beforeEach, describe, expect, it } from "vitest";
import {
  commitContextLocally,
  loadValidatedWorkspace,
  pruneBoundedSnapshots,
  saveDocumentCommitTransaction,
  SyncWaveDB,
} from "@/engine/local-persistence/db";
import { enqueueOrCoalesceOutbox } from "@/engine/sync-engine/outbox";
import {
  createDefaultContext,
  createSeededDocument,
  DEMO_WORKSPACE_ID,
} from "@/engine/workspace-adapter/seed-data";

describe("Dexie local persistence and outbox", () => {
  let testDb: SyncWaveDB;

  beforeEach(async () => {
    testDb = new SyncWaveDB(`syncwave-test-${crypto.randomUUID()}`);
    await testDb.open();
  });

  it("quarantines corrupt workspace records and falls back to latest valid snapshot", async () => {
    const doc = createSeededDocument();
    await saveDocumentCommitTransaction(testDb, {
      workspaceId: DEMO_WORKSPACE_ID,
      document: doc,
      localRevision: 1,
      serverRevision: 1,
      checkpointReason: "initial",
      deviceId: "dev-1",
      cloudAcknowledged: true,
    });

    // Inject corrupt payload directly
    await testDb.workspaces.put({
      workspaceId: DEMO_WORKSPACE_ID,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      document: { broken: true } as any,
      localRevision: 99,
      serverRevision: 1,
      updatedAt: Date.now(),
    });

    const recovered = await loadValidatedWorkspace(testDb, DEMO_WORKSPACE_ID);
    expect(recovered).not.toBeNull();
    expect(recovered?.document.title).toBe("Q4 Revenue Overview");
    expect(await testDb.corrupt.count()).toBe(1);
  });

  it("increments context sequence monotonically without creating document revisions", async () => {
    const ctx = createDefaultContext(DEMO_WORKSPACE_ID, "dev-1");
    const r1 = await commitContextLocally(testDb, ctx);
    const r2 = await commitContextLocally(testDb, { ...ctx, workflowStage: "Layout" });
    expect(r1.meta.contextSeq).toBe(1);
    expect(r2.meta.contextSeq).toBe(2);
    expect(r2.meta.contextDirty).toBe(true);
    expect(await testDb.outbox.count()).toBe(0);
  });

  it("coalesces queued outbox edits but freezes sending operations", async () => {
    const base = createSeededDocument();
    const edit1 = { ...base, title: "Title v1" };
    const edit2 = { ...base, title: "Title v2" };

    const op1 = await enqueueOrCoalesceOutbox(testDb, {
      workspaceId: DEMO_WORKSPACE_ID,
      expectedRevision: 1,
      baseState: base,
      desiredState: edit1,
      changeSummary: "edit 1",
      deviceId: "dev-1",
    });

    const op2 = await enqueueOrCoalesceOutbox(testDb, {
      workspaceId: DEMO_WORKSPACE_ID,
      expectedRevision: 1,
      baseState: base,
      desiredState: edit2,
      changeSummary: "edit 2",
      deviceId: "dev-1",
    });

    expect(op2.operationId).toBe(op1.operationId);
    expect(op2.desiredState.title).toBe("Title v2");

    // Freeze op2 as sending, then enqueue edit3 -> must create new operation
    await testDb.outbox.update(op2.operationId, { status: "sending" });
    const op3 = await enqueueOrCoalesceOutbox(testDb, {
      workspaceId: DEMO_WORKSPACE_ID,
      expectedRevision: 1,
      baseState: base,
      desiredState: { ...base, title: "Title v3" },
      changeSummary: "edit 3",
      deviceId: "dev-1",
    });

    expect(op3.operationId).not.toBe(op2.operationId);
    expect(await testDb.outbox.count()).toBe(2);
  });

  it("preserves outbox-referenced snapshots when pruning", async () => {
    const base = createSeededDocument();
    await testDb.outbox.put({
      operationId: crypto.randomUUID(),
      workspaceId: DEMO_WORKSPACE_ID,
      expectedRevision: 1,
      baseState: base,
      desiredState: base,
      changeSummary: "pending",
      deviceId: "dev-1",
      logicalOrder: 1,
      status: "queued",
      attempts: 0,
      nextRetryAt: null,
      lastError: null,
      requestHash: "abc",
      createdAt: Date.now(),
    });

    for (let i = 1; i <= 6; i++) {
      await testDb.snapshots.put({
        id: `snap-${i}`,
        workspaceId: DEMO_WORKSPACE_ID,
        kind: "local_checkpoint",
        revision: i,
        deviceId: "dev-1",
        reason: `step ${i}`,
        cloudAcknowledged: false,
        document: base,
        createdAt: i * 1000,
      });
    }

    await pruneBoundedSnapshots(testDb, DEMO_WORKSPACE_ID, 3);
    const remaining = await testDb.snapshots.toArray();
    expect(remaining.some((s) => s.revision === 1)).toBe(true);
  });
});
