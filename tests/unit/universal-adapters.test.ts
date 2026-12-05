import { describe, expect, it } from "vitest";
import {
  createWorkspaceByType,
  getWorkspaceAdapter,
  WORKSPACE_CATEGORIES,
} from "@/engine/workspace-adapter/adapters";
import { createDefaultContext } from "@/engine/workspace-adapter/seed-data";
import { evaluateContextCompleteness } from "@/modules/continuity-guardian/guardian.engine";
import { WorkspaceDocumentSchema } from "@/types/continuity";

describe("Level 3 Universal Workspace Adapters", () => {
  it("instantiates and schema-validates all 6 workspace categories", () => {
    expect(WORKSPACE_CATEGORIES).toHaveLength(6);

    for (const cat of WORKSPACE_CATEGORIES) {
      const wsId = `ws-${cat.type}`;
      const doc = createWorkspaceByType(cat.type, wsId, `${cat.label} Test`);
      const parsed = WorkspaceDocumentSchema.safeParse(doc);
      expect(parsed.success, `Failed schema validation for ${cat.type}`).toBe(true);
      expect(doc.workspaceType).toBe(cat.type);

      const ctx = createDefaultContext(wsId, "dev-1", "Laptop");
      const adapter = getWorkspaceAdapter(cat.type);
      const summary = adapter.summarizeContext(doc, ctx);
      expect(summary.length).toBeGreaterThan(5);

      const completeness = evaluateContextCompleteness(ctx, doc);
      expect(completeness.total).toBe(7);
      expect(completeness.captured).toBeGreaterThanOrEqual(4);
    }
  });

  it("reports form validation & local attachment honesty warnings in summary", () => {
    const formDoc = createWorkspaceByType("forms", "ws-form", "Grant Application");
    const ctx = createDefaultContext("ws-form", "dev-1", "Laptop");
    const summary = getWorkspaceAdapter("forms").summarizeContext(formDoc, ctx);
    expect(summary).toContain("Section 1 of 4");
    expect(summary).toContain("re-upload on another device");
  });
});
