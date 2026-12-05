import { describe, expect, it } from "vitest";
import { mergeDocument } from "@/engine/conflict-resolver/merge";
import {
  createSeededDocument,
  WIDGET_KPI_ARR_ID,
  WIDGET_REVENUE_REGION_ID,
} from "@/engine/workspace-adapter/seed-data";

describe("three-way structured document merge", () => {
  it("satisfies identity laws", () => {
    const base = createSeededDocument();
    const local = {
      ...base,
      title: "Q4 Revenue — Edited",
      widgets: base.widgets.map((w) =>
        w.id === WIDGET_KPI_ARR_ID ? { ...w, title: "ARR Updated" } : w
      ),
    };

    const m1 = mergeDocument(base, local, base);
    expect(m1.hasConflicts).toBe(false);
    expect(m1.merged.title).toBe("Q4 Revenue — Edited");
    expect(m1.merged.widgets.find((w) => w.id === WIDGET_KPI_ARR_ID)?.title).toBe("ARR Updated");

    const m2 = mergeDocument(base, base, local);
    expect(m2.hasConflicts).toBe(false);
    expect(m2.merged.title).toBe("Q4 Revenue — Edited");
  });

  it("auto-merges non-overlapping edits across two devices", () => {
    const base = createSeededDocument();
    const local = {
      ...base,
      widgets: base.widgets.map((w) =>
        w.id === WIDGET_KPI_ARR_ID ? { ...w, title: "Net Revenue KPI" } : w
      ),
    };
    const remote = {
      ...base,
      widgets: base.widgets.map((w) =>
        w.id === WIDGET_REVENUE_REGION_ID ? { ...w, title: "Regional Sales Breakdown" } : w
      ),
    };

    const res = mergeDocument(base, local, remote);
    expect(res.hasConflicts).toBe(false);
    expect(res.merged.widgets.find((w) => w.id === WIDGET_KPI_ARR_ID)?.title).toBe("Net Revenue KPI");
    expect(res.merged.widgets.find((w) => w.id === WIDGET_REVENUE_REGION_ID)?.title).toBe(
      "Regional Sales Breakdown"
    );
  });

  it("detects same-property conflicts without losing either value", () => {
    const base = createSeededDocument();
    const local = {
      ...base,
      widgets: base.widgets.map((w) =>
        w.id === WIDGET_REVENUE_REGION_ID ? { ...w, title: "Local Title" } : w
      ),
    };
    const remote = {
      ...base,
      widgets: base.widgets.map((w) =>
        w.id === WIDGET_REVENUE_REGION_ID ? { ...w, title: "Cloud Title" } : w
      ),
    };

    const res = mergeDocument(base, local, remote);
    expect(res.hasConflicts).toBe(true);
    expect(res.conflicts[0].kind).toBe("property");
    expect(res.conflicts[0].localValue).toBe("Local Title");
    expect(res.conflicts[0].remoteValue).toBe("Cloud Title");
  });

  it("detects delete-vs-edit structural conflicts and preserves widget", () => {
    const base = createSeededDocument();
    const local = {
      ...base,
      widgets: base.widgets.filter((w) => w.id !== WIDGET_KPI_ARR_ID),
    };
    const remote = {
      ...base,
      widgets: base.widgets.map((w) =>
        w.id === WIDGET_KPI_ARR_ID ? { ...w, title: "Renamed Remotely" } : w
      ),
    };

    const res = mergeDocument(base, local, remote);
    expect(res.hasConflicts).toBe(true);
    expect(res.conflicts.some((c) => c.kind === "delete_vs_edit")).toBe(true);
    expect(res.merged.widgets.some((w) => w.id === WIDGET_KPI_ARR_ID)).toBe(true);
  });

  it("detects layout overlap conflicts after merging independent moves", () => {
    const base = createSeededDocument();
    const local = {
      ...base,
      widgets: base.widgets.map((w) =>
        w.id === WIDGET_KPI_ARR_ID ? { ...w, x: 4, y: 0, w: 4, h: 2 } : w
      ),
    };
    const remote = {
      ...base,
      widgets: base.widgets.map((w) =>
        w.id === WIDGET_REVENUE_REGION_ID ? { ...w, x: 4, y: 0, w: 8, h: 4 } : w
      ),
    };

    const res = mergeDocument(base, local, remote);
    expect(res.conflicts.some((c) => c.kind === "layout_overlap")).toBe(true);
  });
});
