import {
  DATASET_WHITELIST_FIELDS,
} from "@/engine/workspace-adapter/seed-data";
import { evaluateSafeFormula } from "@/engine/workspace-adapter/formula-parser";
import type {
  ReportItem,
  WorkspaceContext,
  WorkspaceDocument,
  WorkspaceRole,
} from "@/types/continuity";

export type ViewportClass = "desktop" | "tablet" | "mobile";

export interface ValidationEnvironment {
  viewportClass: ViewportClass;
  authoritativeRole: WorkspaceRole;
  nowMs?: number;
  staleThresholdMs?: number;
}

export interface ContextValidationOutput {
  adaptedContext: WorkspaceContext;
  applied: ReportItem[];
  adapted: ReportItem[];
  dropped: ReportItem[];
  warnings: ReportItem[];
  isStaleContext: boolean;
  recomputedFormula: { ok: boolean; value?: number; error?: string } | null;
}

const DEFAULT_STALE_THRESHOLD_MS = 24 * 60 * 60 * 1000;

export function validateAndAdaptContext(
  document: WorkspaceDocument,
  context: WorkspaceContext,
  env: ValidationEnvironment
): ContextValidationOutput {
  const applied: ReportItem[] = [];
  const adapted: ReportItem[] = [];
  const dropped: ReportItem[] = [];
  const warnings: ReportItem[] = [];

  const nowMs = env.nowMs ?? Date.now();
  const staleThresholdMs = env.staleThresholdMs ?? DEFAULT_STALE_THRESHOLD_MS;
  let isStaleContext = false;

  if (context.updatedAtIso) {
    const age = nowMs - Date.parse(context.updatedAtIso);
    if (Number.isFinite(age) && age > staleThresholdMs) {
      isStaleContext = true;
      warnings.push({
        code: "CONTEXT_STALE_AGE",
        category: "sync",
        field: "updatedAtIso",
        label: "Older working session",
        message: `Context is older than 24 hours; dependent formulas and wizard answers were revalidated.`,
        status: "warning",
      });
    }
  }

  const widgetMap = new Map(document.widgets.map((w) => [w.id, w]));
  const datasetMap = new Map(document.datasets.map((d) => [d.id, d]));

  // 1. Workflow stage
  applied.push({
    code: "STAGE_RESTORED",
    category: "workflow_stage",
    field: "workflowStage",
    label: "Workflow stage",
    message: `Resumed in ${context.workflowStage} stage.`,
    status: "restored",
  });

  // 2. Selection & inspector validation
  const validSelectionIds = context.selection.widgetIds.filter((id) => widgetMap.has(id));
  const missingSelectionIds = context.selection.widgetIds.filter((id) => !widgetMap.has(id));

  if (missingSelectionIds.length > 0) {
    dropped.push({
      code: "SELECTION_WIDGET_DELETED",
      category: "selection",
      field: "selection.widgetIds",
      label: "Deleted widget selection",
      message: `Dropped selection for ${missingSelectionIds.length} widget(s) no longer present in the document.`,
      status: "dropped",
    });
  }

  if (validSelectionIds.length > 0) {
    const primary = widgetMap.get(validSelectionIds[0])!;
    applied.push({
      code: "SELECTION_RESTORED",
      category: "selection",
      field: "selection.widgetIds",
      label: "Selected component",
      message: `Restored selection on "${primary.title}" (${context.selection.inspectorTab} tab).`,
      status: "restored",
    });
  }

  let inspectorTab = context.selection.inspectorTab;
  if (validSelectionIds.length > 0) {
    const primary = widgetMap.get(validSelectionIds[0])!;
    if (primary.type === "note" && inspectorTab === "data") {
      inspectorTab = "style";
      adapted.push({
        code: "INSPECTOR_TAB_ADAPTED",
        category: "selection",
        field: "selection.inspectorTab",
        label: "Inspector tab",
        message: `Note widget has no Data tab; adapted inspector to Style tab.`,
        status: "adapted",
      });
    }
  }

  // 3. Unsaved drafts validation
  const validDrafts: WorkspaceContext["drafts"] = {};
  let restoredDraftCount = 0;
  for (const [widgetId, draft] of Object.entries(context.drafts)) {
    if (!widgetMap.has(widgetId)) {
      dropped.push({
        code: "DRAFT_WIDGET_MISSING",
        category: "unsaved_work",
        field: `drafts.${widgetId}`,
        label: "Orphaned widget draft",
        message: `Dropped unsaved draft for deleted widget ${widgetId.slice(0, 8)}.`,
        status: "dropped",
      });
      continue;
    }
    if (draft.datasetId && !datasetMap.has(draft.datasetId)) {
      dropped.push({
        code: "DRAFT_DATASET_MISSING",
        category: "unsaved_work",
        field: `drafts.${widgetId}.datasetId`,
        label: "Draft dataset binding",
        message: `Dataset "${draft.datasetId}" is unavailable; omitted draft dataset field.`,
        status: "dropped",
      });
      const { datasetId: _omit, ...rest } = draft;
      if (Object.keys(rest).length > 0) {
        validDrafts[widgetId] = rest;
        restoredDraftCount++;
      }
      continue;
    }
    validDrafts[widgetId] = draft;
    restoredDraftCount++;
  }

  if (restoredDraftCount > 0) {
    const draftNames = Object.keys(validDrafts)
      .map((id) => widgetMap.get(id)?.title ?? id.slice(0, 6))
      .slice(0, 3);
    applied.push({
      code: "DRAFTS_RESTORED",
      category: "unsaved_work",
      field: "drafts",
      label: "Unsaved inspector drafts",
      message: `Restored uncommitted draft edits on ${draftNames.join(", ")}${restoredDraftCount > 3 ? ` (+${restoredDraftCount - 3} more)` : ""}.`,
      status: "restored",
    });
  }

  // 4. Navigation & filters
  const filterParts: string[] = [];
  if (context.navigation.filters.region && context.navigation.filters.region !== "All") {
    filterParts.push(`Region: ${context.navigation.filters.region}`);
  }
  if (context.navigation.filters.dateRange && context.navigation.filters.dateRange !== "Q4 Full") {
    filterParts.push(`Date: ${context.navigation.filters.dateRange}`);
  }
  if (context.navigation.filters.segment && context.navigation.filters.segment !== "All") {
    filterParts.push(`Segment: ${context.navigation.filters.segment}`);
  }
  if (context.navigation.filters.dataset && context.navigation.filters.dataset !== "all") {
    filterParts.push(`Dataset: ${context.navigation.filters.dataset}`);
  }
  if (context.navigation.filters.status) {
    filterParts.push(`Status: ${context.navigation.filters.status}`);
  }

  if (filterParts.length > 0 || context.navigation.search) {
    const desc = [
      filterParts.length > 0 ? filterParts.join(", ") : "",
      context.navigation.search ? `search "${context.navigation.search}"` : "",
    ]
      .filter(Boolean)
      .join("; ");
    applied.push({
      code: "NAVIGATION_RESTORED",
      category: "navigation",
      field: "navigation",
      label: "Filters & search",
      message: `Restored ${desc || "active navigation filters"}.`,
      status: "restored",
    });
  }

  // 5. Temporary calculations (safe formula scratchpad)
  let recomputedFormula: ContextValidationOutput["recomputedFormula"] = null;
  if (context.formulaScratchpad?.expression.trim()) {
    const allowed = Array.from(
      new Set(Object.values(DATASET_WHITELIST_FIELDS).flat())
    );
    const evalResult = evaluateSafeFormula(
      context.formulaScratchpad.expression,
      context.formulaScratchpad.inputs,
      allowed
    );
    if (evalResult.ok) {
      recomputedFormula = { ok: true, value: evalResult.value };
      applied.push({
        code: "FORMULA_RECOMPUTED",
        category: "calculations",
        field: "formulaScratchpad",
        label: "Formula scratchpad",
        message: `Recomputed "${context.formulaScratchpad.expression}" = ${evalResult.value}.`,
        status: "restored",
      });
    } else {
      recomputedFormula = { ok: false, error: evalResult.error };
      dropped.push({
        code: "FORMULA_INVALID",
        category: "calculations",
        field: "formulaScratchpad",
        label: "Formula scratchpad",
        message: `Formula could not recompute safely (${evalResult.error}).`,
        status: "dropped",
      });
    }
  }

  // 6. Publish wizard validation
  let validatedWizard = context.publishWizard;
  if (validatedWizard) {
    let targetStep = validatedWizard.step;
    if (targetStep >= 2 && document.widgets.length === 0) {
      targetStep = 1;
      dropped.push({
        code: "WIZARD_STEP_ROLLED_BACK",
        category: "partial_action",
        field: "publishWizard.step",
        label: "Publish wizard",
        message: `Dashboard has no widgets; rolled Publish wizard back from step ${validatedWizard.step} to step 1.`,
        status: "dropped",
      });
    } else if (targetStep === 4 && !validatedWizard.answers.accessLevel) {
      targetStep = 3;
      adapted.push({
        code: "WIZARD_STEP_ADAPTED",
        category: "partial_action",
        field: "publishWizard.step",
        label: "Publish wizard",
        message: `Access configuration missing; positioned Publish wizard at step 3 of 4.`,
        status: "adapted",
      });
    } else {
      applied.push({
        code: "WIZARD_RESTORED",
        category: "partial_action",
        field: "publishWizard",
        label: "Publish wizard",
        message: `Resumed Publish wizard at step ${targetStep} of 4 with saved answers.`,
        status: "restored",
      });
    }
    validatedWizard = { ...validatedWizard, step: targetStep };
  }

  // 7. Permissions validation (server role is authoritative)
  if (
    context.permissionSnapshot &&
    context.permissionSnapshot !== env.authoritativeRole
  ) {
    warnings.push({
      code: "ROLE_CHANGED",
      category: "permissions",
      field: "permissionSnapshot",
      label: "Permission change",
      message: `Role changed from ${context.permissionSnapshot} to ${env.authoritativeRole}. ${
        env.authoritativeRole === "viewer"
          ? "Local drafts are preserved read-only; server commits are blocked."
          : ""
      }`.trim(),
      status: "warning",
    });
  } else if (env.authoritativeRole === "viewer") {
    warnings.push({
      code: "VIEWER_READ_ONLY",
      category: "permissions",
      field: "role",
      label: "Viewer role",
      message: "You currently have viewer access; drafts remain readable locally, commits are disabled.",
      status: "warning",
    });
  }

  if (context.undoSummary) {
    applied.push({
      code: "UNDO_SUMMARY_RESTORED",
      category: "partial_action",
      field: "undoSummary",
      label: "Last undo checkpoint",
      message: `Preserved undo state: ${context.undoSummary}.`,
      status: "restored",
    });
  }

  // 8. Viewport adaptation (semantic/document-space anchor, not raw pixels)
  const boundedZoom = Math.min(2.5, Math.max(0.4, context.viewport.zoom));
  const anchorId =
    context.viewport.semanticAnchorWidgetId &&
    widgetMap.has(context.viewport.semanticAnchorWidgetId)
      ? context.viewport.semanticAnchorWidgetId
      : validSelectionIds[0];

  const sourceViewportClass = context.viewport.viewportClass ?? "desktop";
  let expandedPanels = [...context.panels.expanded];

  if (env.viewportClass !== sourceViewportClass) {
    if (env.viewportClass === "tablet" || env.viewportClass === "mobile") {
      expandedPanels = expandedPanels.filter((p) => p !== "inspector");
      adapted.push({
        code: "VIEWPORT_ADAPTED_SHEET",
        category: "ui_position",
        field: "viewport",
        label: "Viewport adaptation",
        message: `Adapted ${sourceViewportClass} side inspector into a ${env.viewportClass} bottom sheet while preserving semantic canvas anchor.`,
        status: "adapted",
      });
    } else {
      adapted.push({
        code: "VIEWPORT_ADAPTED_DESKTOP",
        category: "ui_position",
        field: "viewport",
        label: "Viewport adaptation",
        message: `Adapted ${sourceViewportClass} layout to desktop canvas with expanded inspector.`,
        status: "adapted",
      });
    }
  } else {
    applied.push({
      code: "VIEWPORT_RESTORED",
      category: "ui_position",
      field: "viewport",
      label: "Canvas position",
      message: `Restored canvas zoom (${Math.round(boundedZoom * 100)}%) and semantic anchor.`,
      status: "restored",
    });
  }

  const adaptedContext: WorkspaceContext = {
    ...context,
    selection: {
      ...context.selection,
      widgetIds: validSelectionIds,
      inspectorTab,
    },
    viewport: {
      ...context.viewport,
      zoom: boundedZoom,
      semanticAnchorWidgetId: anchorId,
      viewportClass: env.viewportClass,
    },
    panels: {
      ...context.panels,
      expanded: expandedPanels,
    },
    drafts: validDrafts,
    publishWizard: validatedWizard,
    permissionSnapshot: env.authoritativeRole,
  };

  return {
    adaptedContext,
    applied,
    adapted,
    dropped,
    warnings,
    isStaleContext,
    recomputedFormula,
  };
}
