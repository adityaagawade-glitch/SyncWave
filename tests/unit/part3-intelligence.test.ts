import { describe, expect, it } from "vitest";
import { SyncWaveDB } from "@/engine/local-persistence/db";
import { createDefaultContext } from "@/engine/workspace-adapter/seed-data";
import {
  getSafeResumeGuidance,
  recordPublishStepProgress,
  recordPublishSubmissionOutcome,
} from "@/modules/action-ledger/action-ledger.service";
import {
  computeRecoveryRisk,
  evaluateContextCompleteness,
  listContinuityEvents,
  recordContinuityEvent,
} from "@/modules/continuity-guardian/guardian.engine";

describe("Phase 2 Part 3 Continuity Guardian & Action Ledger", () => {
  it("evaluates 7/7 context completeness and high risk when offline with pending edits", () => {
    const ctx = createDefaultContext("ws-test", "dev-1", "Laptop");
    ctx.selection.widgetIds = ["w-1"];
    ctx.formulaScratchpad = { expression: "=SUM(A, B)", inputs: { A: 10, B: 20 } };
    ctx.publishWizard = { step: 2, answers: { accessLevel: "workspace" } };

    const completeness = evaluateContextCompleteness(ctx);
    expect(completeness.captured).toBe(7);
    expect(completeness.total).toBe(7);

    const offlineRisk = computeRecoveryRisk({
      pendingOperations: 3,
      unsyncedDrafts: 1,
      contextCompletenessRatio: completeness.ratio,
      secondsSinceLastCloudCheckpoint: 180,
      connectivityAvailable: false,
    });
    expect(offlineRisk.riskLevel).toBe("high");
    expect(offlineRisk.score).toBeGreaterThan(20);

    const syncedRisk = computeRecoveryRisk({
      pendingOperations: 0,
      unsyncedDrafts: 0,
      contextCompletenessRatio: 1,
      secondsSinceLastCloudCheckpoint: 5,
      connectivityAvailable: true,
      serverRevision: 2,
    });
    expect(syncedRisk.riskLevel).toBe("low");
    expect(syncedRisk.statusLabel).toBe("Protected and synced");

    const pendingNoCloudBaseline = computeRecoveryRisk({
      pendingOperations: 1,
      unsyncedDrafts: 0,
      contextCompletenessRatio: 6 / 7,
      secondsSinceLastCloudCheckpoint: 5,
      connectivityAvailable: true,
      serverRevision: 0,
    });
    expect(pendingNoCloudBaseline.riskLevel).toBe("medium");
    expect(pendingNoCloudBaseline.statusTone).toBe("pending");
    expect(pendingNoCloudBaseline.statusLabel).toContain("No cloud revision yet");

    const conflictRisk = computeRecoveryRisk({
      pendingOperations: 1,
      unsyncedDrafts: 0,
      contextCompletenessRatio: 1,
      secondsSinceLastCloudCheckpoint: 5,
      connectivityAvailable: true,
      serverRevision: 3,
      conflictCount: 1,
    });
    expect(conflictRisk.riskLevel).toBe("high");
    expect(conflictRisk.statusTone).toBe("error");
    expect(conflictRisk.statusLabel).toBe("Conflict requires resolution");

    const cloudErrorRisk = computeRecoveryRisk({
      pendingOperations: 1,
      unsyncedDrafts: 0,
      contextCompletenessRatio: 1,
      secondsSinceLastCloudCheckpoint: 5,
      connectivityAvailable: true,
      serverRevision: 0,
      cloudError: "relation \"workspace_revisions\" does not exist",
    });
    expect(cloudErrorRisk.riskLevel).toBe("high");
    expect(cloudErrorRisk.statusTone).toBe("warning");
    expect(cloudErrorRisk.statusLabel).toBe("Cloud sync error · Local work protected");

    // 6/7 completeness exposes exact missing context field (no widget selected by default)
    const ctxSixOfSeven = createDefaultContext("ws-test", "dev-1", "Laptop");
    ctxSixOfSeven.formulaScratchpad = { expression: "=SUM(A, B)", inputs: { A: 10, B: 20 } };
    const reportSix = evaluateContextCompleteness(ctxSixOfSeven);
    expect(reportSix.captured).toBe(6);
    const missing = reportSix.items.filter((i) => !i.captured).map((i) => i.label);
    expect(missing).toEqual(["Selected widget"]);
  });

  it("persists continuity events in Dexie and preserves completed steps + unknown verification guard in Action Ledger", async () => {
    const testDb = new SyncWaveDB(`syncwave-part3-test-${crypto.randomUUID()}`);
    await recordContinuityEvent(testDb, {
      workspaceId: "ws-part3",
      deviceId: "dev-laptop",
      eventType: "NETWORK_INTERRUPTED",
      riskLevel: "high",
      summary: "Connection dropped with 2 queued edits.",
    });

    const events = await listContinuityEvents(testDb, "ws-part3");
    expect(events).toHaveLength(1);
    expect(events[0].eventType).toBe("NETWORK_INTERRUPTED");

    await recordPublishStepProgress(testDb, "ws-part3", "dev-laptop", 3);
    const interrupted = await recordPublishSubmissionOutcome(
      testDb,
      "ws-part3",
      "dev-laptop",
      "unknown",
      "Network interrupted mid-publish."
    );

    const guidance = getSafeResumeGuidance(interrupted);
    expect(guidance.requiresVerification).toBe(true);
    expect(guidance.completedCount).toBe(3);
    expect(guidance.totalSteps).toBe(4);

    const completed = await recordPublishSubmissionOutcome(
      testDb,
      "ws-part3",
      "dev-laptop",
      "completed"
    );
    const doneGuidance = getSafeResumeGuidance(completed);
    expect(doneGuidance.requiresVerification).toBe(false);
    expect(doneGuidance.completedCount).toBe(4);

    await testDb.delete();
  });
});
