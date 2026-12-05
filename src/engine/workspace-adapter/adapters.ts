import { createSeededDocument } from "@/engine/workspace-adapter/seed-data";
import type {
  WorkspaceCategory,
  WorkspaceContext,
  WorkspaceDocument,
} from "@/types/continuity";

export interface WorkspaceCategoryMeta {
  type: WorkspaceCategory;
  label: string;
  tagline: string;
  status: "Ready" | "Prototype";
  recommendedFor: string;
}

export interface WorkspaceAdapter {
  meta: WorkspaceCategoryMeta;
  createInitialDocument: (workspaceId: string, title: string) => WorkspaceDocument;
  summarizeContext: (doc: WorkspaceDocument, ctx: WorkspaceContext) => string;
  getCompletenessItems: (
    doc: WorkspaceDocument,
    ctx: WorkspaceContext
  ) => { label: string; captured: boolean }[];
}

export const WORKSPACE_CATEGORIES: WorkspaceCategoryMeta[] = [
  {
    type: "analytics",
    label: "Analytics Dashboard",
    tagline: "Charts, metrics, widgets, filters and formula reports",
    status: "Ready",
    recommendedFor: "Business analysts, founders, operations",
  },
  {
    type: "forms",
    label: "Forms & Applications",
    tagline: "Multi-step forms, validation, conditional fields and submissions",
    status: "Ready",
    recommendedFor: "Students, applicants, HR, founders",
  },
  {
    type: "projects",
    label: "Project Management",
    tagline: "Kanban board, tasks, sprint state and dependency recovery",
    status: "Ready",
    recommendedFor: "Teams, PMs, developers, freelancers",
  },
  {
    type: "documents",
    label: "Documents & Research",
    tagline: "Sections, semantic block drafts and citations",
    status: "Ready",
    recommendedFor: "Researchers, students, writers",
  },
  {
    type: "spreadsheet",
    label: "Spreadsheet",
    tagline: "Cells, active range and uncommitted formula drafts",
    status: "Prototype",
    recommendedFor: "Finance, analysts, accountants",
  },
  {
    type: "development",
    label: "Development",
    tagline: "Open files, unsaved buffers and saved terminal history",
    status: "Prototype",
    recommendedFor: "Engineers, technical teams",
  },
];

const BASE_SEED_BASE = (workspaceId: string, type: WorkspaceCategory, title: string): WorkspaceDocument => {
  const base = createSeededDocument(workspaceId);
  return {
    ...base,
    workspaceId,
    workspaceType: type,
    title,
    widgets: type === "analytics" ? base.widgets : [],
    committedFormulas: type === "analytics" ? base.committedFormulas : [],
  };
};

const ADAPTER_REGISTRY: Record<WorkspaceCategory, WorkspaceAdapter> = {
  analytics: {
    meta: WORKSPACE_CATEGORIES[0],
    createInitialDocument: (workspaceId, title) => ({
      ...createSeededDocument(workspaceId),
      workspaceType: "analytics",
      title,
    }),
    summarizeContext: (_doc, ctx) =>
      `Stage: ${ctx.workflowStage} · Selected widgets: ${ctx.selection.widgetIds.length} · Formula scratchpad: ${ctx.formulaScratchpad?.expression ? "preserved" : "empty"}`,
    getCompletenessItems: (_doc, ctx) => [
      { label: "Workspace ID", captured: Boolean(ctx.workspaceId) },
      { label: "Workflow stage", captured: Boolean(ctx.workflowStage) },
      { label: "Selected widget", captured: ctx.selection.widgetIds.length > 0 },
      { label: "Formula draft", captured: Boolean(ctx.formulaScratchpad?.expression?.trim()) },
      { label: "Canvas position", captured: Number.isFinite(ctx.viewport.zoom) },
      { label: "Active inspector", captured: Boolean(ctx.selection.inspectorTab) },
      { label: "Publish progress", captured: Boolean(ctx.publishWizard?.step) },
    ],
  },
  forms: {
    meta: WORKSPACE_CATEGORIES[1],
    createInitialDocument: (workspaceId, title) => ({
      ...BASE_SEED_BASE(workspaceId, "forms", title),
      formsData: {
        sectionIndex: 0,
        totalSections: 4,
        answers: {
          fullName: "",
          email: "",
          applicantType: "Student",
          businessName: "",
          annualIncome: "",
          statement: "",
          agreedTerms: false,
        },
        validationErrors: {},
        attachments: [{ field: "transcript", fileName: "Academic_Transcript.pdf", synced: false }],
        deadlineIso: "2026-12-31T23:59:00Z",
      },
    }),
    summarizeContext: (doc) => {
      const f = doc.formsData;
      if (!f) return "Multi-step form workspace";
      const errCount = Object.keys(f.validationErrors).length;
      const localFiles = f.attachments.filter((a) => !a.synced).length;
      return `Section ${f.sectionIndex + 1} of ${f.totalSections}${errCount > 0 ? ` · ${errCount} validation issue(s)` : ""}${localFiles > 0 ? ` · ${localFiles} local attachment needs re-upload on another device` : ""}`;
    },
    getCompletenessItems: (doc, ctx) => {
      const f = doc.formsData;
      return [
        { label: "Form identity", captured: Boolean(ctx.workspaceId) },
        { label: "Active section", captured: typeof f?.sectionIndex === "number" },
        { label: "Entered answers", captured: Object.values(f?.answers ?? {}).some(Boolean) },
        { label: "Validation state", captured: Boolean(f?.validationErrors) },
        { label: "Attachment metadata", captured: (f?.attachments?.length ?? 0) > 0 },
        { label: "Deadline check", captured: Boolean(f?.deadlineIso) },
        { label: "Submission status", captured: Boolean(f?.submittedAt || ctx.publishWizard?.step) },
      ];
    },
  },
  projects: {
    meta: WORKSPACE_CATEGORIES[2],
    createInitialDocument: (workspaceId, title) => ({
      ...BASE_SEED_BASE(workspaceId, "projects", title),
      projectsData: {
        view: "kanban",
        activeSprint: "Sprint 2",
        tasks: [
          {
            id: "task-auth",
            title: "Configure device authentication",
            description: "Independent Supabase login & device registry.",
            column: "In Progress",
            priority: "high",
            assignee: "Alex",
          },
          {
            id: "task-sync",
            title: "Wire dependency-aware handoff",
            description: "Depends on device authentication task before rollout.",
            column: "Backlog",
            priority: "high",
            assignee: "Maya",
            dependsOnIds: ["task-auth"],
          },
          {
            id: "task-audit",
            title: "Verify offline queue drain",
            description: "Confirm outbox flushes cleanly on reconnection.",
            column: "Review",
            priority: "medium",
            assignee: "Jordan",
          },
        ],
      },
    }),
    summarizeContext: (doc, ctx) => {
      const p = doc.projectsData;
      if (!p) return "Project Kanban workspace";
      const selectedTask = (ctx.adapterState?.selectedTaskId as string | undefined) ?? p.tasks[0]?.title;
      return `${p.activeSprint} · ${p.view.toUpperCase()} view · ${p.tasks.length} tasks · Focus: ${selectedTask}`;
    },
    getCompletenessItems: (doc, ctx) => [
      { label: "Project ID", captured: Boolean(ctx.workspaceId) },
      { label: "Active view (Kanban/List)", captured: Boolean(doc.projectsData?.view) },
      { label: "Active sprint", captured: Boolean(doc.projectsData?.activeSprint) },
      { label: "Task states", captured: (doc.projectsData?.tasks.length ?? 0) > 0 },
      { label: "Dependency graph", captured: Boolean(doc.projectsData?.tasks.some((t) => t.dependsOnIds?.length)) },
      { label: "Selected task", captured: Boolean(ctx.adapterState?.selectedTaskId ?? doc.projectsData?.tasks[0]?.id) },
      { label: "Priority filter", captured: true },
    ],
  },
  documents: {
    meta: WORKSPACE_CATEGORIES[3],
    createInitialDocument: (workspaceId, title) => ({
      ...BASE_SEED_BASE(workspaceId, "documents", title),
      documentsData: {
        activeSectionId: "sec-method",
        sections: [
          {
            id: "sec-intro",
            title: "1. Introduction",
            body: "Digital workflows break when browser sessions restart or users switch between laptop and tablet mid-task.",
          },
          {
            id: "sec-method",
            title: "2. Methodology",
            body: "SyncWave separates document mutations from per-device working context snapshots anchored by block IDs.",
          },
          {
            id: "sec-findings",
            title: "3. Findings",
            body: "Deterministic local-first recovery eliminates lost drafts while flagging cross-device conflicts explicitly.",
          },
        ],
        references: [
          { id: "ref-1", label: "Local-First Software Principles", url: "https://www.inkandswitch.com/local-first/" },
          { id: "ref-2", label: "IndexedDB & Outbox Patterns", url: "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API" },
        ],
      },
    }),
    summarizeContext: (doc) => {
      const d = doc.documentsData;
      const sec = d?.sections.find((s) => s.id === d.activeSectionId) ?? d?.sections[0];
      return `Active section: ${sec?.title ?? "Intro"} · ${d?.references.length ?? 0} references preserved`;
    },
    getCompletenessItems: (doc, ctx) => [
      { label: "Document ID", captured: Boolean(ctx.workspaceId) },
      { label: "Active section anchor", captured: Boolean(doc.documentsData?.activeSectionId) },
      { label: "Section text buffer", captured: (doc.documentsData?.sections.length ?? 0) > 0 },
      { label: "Citations list", captured: (doc.documentsData?.references.length ?? 0) > 0 },
      { label: "Reading/edit mode", captured: true },
      { label: "Canvas zoom", captured: Number.isFinite(ctx.viewport.zoom) },
      { label: "Draft recovery state", captured: true },
    ],
  },
  spreadsheet: {
    meta: WORKSPACE_CATEGORIES[4],
    createInitialDocument: (workspaceId, title) => ({
      ...BASE_SEED_BASE(workspaceId, "spreadsheet", title),
      spreadsheetData: {
        activeSheetName: "Q4 Model",
        cells: {
          A1: "Region",
          B1: "Revenue",
          A2: "EMEA",
          B2: "420000",
          A3: "APAC",
          B3: "310000",
          A4: "Total",
          B4: "=SUM(B2:B3)",
        },
      },
    }),
    summarizeContext: (doc, ctx) =>
      `Sheet: ${doc.spreadsheetData?.activeSheetName ?? "Sheet 1"} · Cell: ${String(ctx.adapterState?.activeCell ?? "B4")}`,
    getCompletenessItems: (doc, ctx) => [
      { label: "Workbook ID", captured: Boolean(ctx.workspaceId) },
      { label: "Active sheet", captured: Boolean(doc.spreadsheetData?.activeSheetName) },
      { label: "Selected cell", captured: Boolean(ctx.adapterState?.activeCell ?? "B4") },
      { label: "Formula bar draft", captured: true },
      { label: "Grid values", captured: Object.keys(doc.spreadsheetData?.cells ?? {}).length > 0 },
      { label: "Zoom", captured: Number.isFinite(ctx.viewport.zoom) },
      { label: "Revision sync", captured: true },
    ],
  },
  development: {
    meta: WORKSPACE_CATEGORIES[5],
    createInitialDocument: (workspaceId, title) => ({
      ...BASE_SEED_BASE(workspaceId, "development", title),
      developmentData: {
        repository: "syncwave-core",
        activeFile: "src/sync.ts",
        files: {
          "src/sync.ts": "export async function syncOutbox(rev: number) {\n  // Preserved local buffer\n  return rev + 1;\n}",
          "src/auth.ts": "export const sessionMode = 'independent-device';",
        },
        lastCommand: "npm test -- auth-foundation",
        lastOutput: "19/19 checks passed (saved terminal snapshot; re-run locally on new device).",
      },
    }),
    summarizeContext: (doc) =>
      `File: ${doc.developmentData?.activeFile ?? "src/sync.ts"} · Saved terminal log preserved`,
    getCompletenessItems: (doc, ctx) => [
      { label: "Repository ID", captured: Boolean(ctx.workspaceId) },
      { label: "Active file tab", captured: Boolean(doc.developmentData?.activeFile) },
      { label: "Unsaved code buffer", captured: Object.keys(doc.developmentData?.files ?? {}).length > 0 },
      { label: "Saved command log", captured: Boolean(doc.developmentData?.lastCommand) },
      { label: "Device boundary note", captured: true },
      { label: "Cursor anchor", captured: true },
      { label: "Sync state", captured: true },
    ],
  },
};

export function getWorkspaceAdapter(type?: WorkspaceCategory): WorkspaceAdapter {
  return ADAPTER_REGISTRY[type ?? "analytics"] ?? ADAPTER_REGISTRY.analytics;
}

export function createWorkspaceByType(
  type: WorkspaceCategory,
  workspaceId: string,
  title: string
): WorkspaceDocument {
  return getWorkspaceAdapter(type).createInitialDocument(workspaceId, title);
}
