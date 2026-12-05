import { describe, expect, it } from "vitest";
import { computeResumePlan } from "@/engine/resume-engine/resume";
import {
  createDefaultContext,
  createSeededDocument,
  DEMO_WORKSPACE_ID,
  WIDGET_EXEC_NOTE_ID,
  WIDGET_KPI_ARR_ID,
  WIDGET_REVENUE_REGION_ID,
} from "@/engine/workspace-adapter/seed-data";

describe("resume-engine and context-validator", () => {
  it("drops deleted widget selection, flags invalid formula, warns on role downgrade, and adapts tablet viewport", () => {
    const doc = {
      ...createSeededDocument(),
      widgets: createSeededDocument().widgets.filter((w) => w.id !== WIDGET_KPI_ARR_ID),
    };

    const ctx = createDefaultContext(DEMO_WORKSPACE_ID, "laptop-a", "Laptop A");
    ctx.seq = 4;
    ctx.workflowStage = "Layout";
    ctx.selection = {
      widgetIds: [WIDGET_KPI_ARR_ID, WIDGET_EXEC_NOTE_ID],
      inspectorTab: "data",
    };
    ctx.drafts = {
      [WIDGET_KPI_ARR_ID]: { title: "Orphaned Draft" },
      [WIDGET_REVENUE_REGION_ID]: { title: "Draft Region Title" },
    };
    ctx.formulaScratchpad = {
      expression: "unknownField + 10",
      inputs: { revenue: 100 },
    };
    ctx.publishWizard = {
      step: 3,
      answers: { accessLevel: "workspace", includeFormulaAudit: true },
    };
    ctx.navigation = {
      filters: { region: "Europe", dateRange: "Dec Only", segment: "Enterprise" },
      search: "Revenue",
    };
    ctx.undoSummary = "Undo: Added New KPI Metric";
    ctx.permissionSnapshot = "editor";
    ctx.viewport.viewportClass = "desktop";

    const result = computeResumePlan({
      document: doc,
      currentDeviceId: "tablet-b",
      localContext: null,
      localContextAckSeq: 0,
      cloudContexts: [
        {
          workspaceId: DEMO_WORKSPACE_ID,
          userId: "user-1",
          deviceId: "laptop-a",
          deviceName: "Laptop A",
          seq: 4,
          payload: ctx,
          receivedAt: "2026-12-05T09:00:00.000Z",
        },
      ],
      remoteDevices: [
        {
          deviceId: "laptop-a",
          deviceName: "Laptop A",
          lastSeenAt: "2026-12-05T09:01:00.000Z",
          lastReportedPendingDocs: 2,
          lastReportedContextSeq: 5,
          lastReportedContextDirty: true,
        },
      ],
      environment: {
        viewportClass: "tablet",
        authoritativeRole: "viewer",
        nowMs: Date.parse("2026-12-05T09:05:00.000Z"),
      },
    });

    expect(result.plan.selectedContextDeviceId).toBe("laptop-a");
    expect(result.plan.selectedContextSyncedToCloud).toBe(true);
    expect(result.plan.dropped.some((d) => d.code === "SELECTION_WIDGET_DELETED")).toBe(true);
    expect(result.plan.dropped.some((d) => d.code === "DRAFT_WIDGET_MISSING")).toBe(true);
    expect(result.plan.dropped.some((d) => d.code === "FORMULA_INVALID")).toBe(true);
    expect(result.plan.adapted.some((a) => a.code === "VIEWPORT_ADAPTED_SHEET")).toBe(true);
    expect(result.plan.warnings.some((w) => w.code === "ROLE_CHANGED")).toBe(true);
    expect(result.plan.applied.find((a) => a.code === "NAVIGATION_RESTORED")?.message).toContain("Region: Europe");
    expect(result.plan.applied.find((a) => a.code === "DRAFTS_RESTORED")?.message).toContain("Revenue by region");
    expect(result.plan.applied.some((a) => a.code === "UNDO_SUMMARY_RESTORED")).toBe(true);
    expect(result.plan.pendingElsewhere[0].message).toContain("last reported 2 pending");
    expect(result.resolvedContext?.drafts[WIDGET_REVENUE_REGION_ID]?.title).toBe(
      "Draft Region Title"
    );
  });
});
