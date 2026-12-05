import { z } from "zod";

export const WORKSPACE_DOC_SCHEMA_VERSION = 1;
export const WORKSPACE_CONTEXT_SCHEMA_VERSION = 1;

export const WidgetTypeSchema = z.enum([
  "kpi",
  "line_chart",
  "bar_chart",
  "table",
  "note",
]);
export type WidgetType = z.infer<typeof WidgetTypeSchema>;

export const WorkflowStageSchema = z.enum([
  "Data",
  "Layout",
  "Style",
  "Review",
  "Publish",
]);
export type WorkflowStage = z.infer<typeof WorkflowStageSchema>;

export const WorkspaceRoleSchema = z.enum(["owner", "editor", "viewer"]);
export type WorkspaceRole = z.infer<typeof WorkspaceRoleSchema>;

export const WorkspaceCategorySchema = z.enum([
  "analytics",
  "forms",
  "projects",
  "documents",
  "spreadsheet",
  "development",
]);
export type WorkspaceCategory = z.infer<typeof WorkspaceCategorySchema>;

export const FormsWorkspaceDataSchema = z.object({
  sectionIndex: z.number().int().min(0).max(10),
  totalSections: z.number().int().min(1).max(10),
  answers: z.record(z.string(), z.union([z.string(), z.boolean()])),
  validationErrors: z.record(z.string(), z.string()),
  attachments: z.array(
    z.object({
      field: z.string(),
      fileName: z.string(),
      synced: z.boolean(),
    })
  ),
  submittedAt: z.string().optional(),
  deadlineIso: z.string().optional(),
});
export type FormsWorkspaceData = z.infer<typeof FormsWorkspaceDataSchema>;

export const ProjectTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(140),
  description: z.string().max(1000).optional(),
  column: z.enum(["Backlog", "In Progress", "Review", "Done"]),
  priority: z.enum(["low", "medium", "high"]),
  assignee: z.string().max(80),
  dependsOnIds: z.array(z.string()).optional(),
});
export type ProjectTask = z.infer<typeof ProjectTaskSchema>;

export const ProjectsWorkspaceDataSchema = z.object({
  view: z.enum(["kanban", "list"]),
  activeSprint: z.string().max(80),
  tasks: z.array(ProjectTaskSchema),
});
export type ProjectsWorkspaceData = z.infer<typeof ProjectsWorkspaceDataSchema>;

export const DocumentsWorkspaceDataSchema = z.object({
  activeSectionId: z.string(),
  sections: z.array(
    z.object({
      id: z.string(),
      title: z.string().max(140),
      body: z.string().max(12000),
    })
  ),
  references: z.array(
    z.object({
      id: z.string(),
      label: z.string().max(160),
      url: z.string().max(300),
    })
  ),
});
export type DocumentsWorkspaceData = z.infer<typeof DocumentsWorkspaceDataSchema>;

export const SpreadsheetWorkspaceDataSchema = z.object({
  activeSheetName: z.string().max(80),
  cells: z.record(z.string(), z.string()),
});
export type SpreadsheetWorkspaceData = z.infer<typeof SpreadsheetWorkspaceDataSchema>;

export const DevelopmentWorkspaceDataSchema = z.object({
  repository: z.string().max(120),
  activeFile: z.string().max(120),
  files: z.record(z.string(), z.string()),
  lastCommand: z.string().max(240),
  lastOutput: z.string().max(1000),
});
export type DevelopmentWorkspaceData = z.infer<typeof DevelopmentWorkspaceDataSchema>;

export const DatasetIdSchema = z.enum([
  "q4_sales",
  "payment_status",
  "support_tickets",
]);
export type DatasetId = z.infer<typeof DatasetIdSchema>;

export const DashboardWidgetSchema = z.object({
  id: z.string().min(1),
  type: WidgetTypeSchema,
  title: z.string().min(1).max(140),
  datasetId: DatasetIdSchema.optional(),
  metric: z.string().max(80).optional(),
  groupBy: z.string().max(80).optional(),
  noteText: z.string().max(2000).optional(),
  accentColor: z.string().max(32).optional(),
  x: z.number().int().min(0).max(11),
  y: z.number().int().min(0).max(100),
  w: z.number().int().min(1).max(12),
  h: z.number().int().min(1).max(12),
});
export type DashboardWidget = z.infer<typeof DashboardWidgetSchema>;

export const DatasetBindingSchema = z.object({
  id: DatasetIdSchema,
  name: z.string().min(1).max(120),
  fields: z.array(z.string().min(1)),
});
export type DatasetBinding = z.infer<typeof DatasetBindingSchema>;

export const FormulaDefinitionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(100),
  expression: z.string().min(1).max(300),
  inputs: z.record(z.string(), z.number()),
  lastResult: z.number().nullable(),
});
export type FormulaDefinition = z.infer<typeof FormulaDefinitionSchema>;

export const WorkspaceDocumentSchema = z.object({
  schemaVersion: z.number().int().min(1),
  workspaceId: z.string().min(1),
  workspaceType: WorkspaceCategorySchema.optional(),
  title: z.string().min(1).max(140),
  widgets: z.array(DashboardWidgetSchema),
  datasets: z.array(DatasetBindingSchema),
  committedFormulas: z.array(FormulaDefinitionSchema),
  publishState: z.object({
    status: z.enum(["draft", "published"]),
    publishedAt: z.string().optional(),
    mode: z.enum(["demo", "production"]).optional(),
    accessLevel: z.enum(["private", "workspace", "link"]).optional(),
  }),
  formsData: FormsWorkspaceDataSchema.optional(),
  projectsData: ProjectsWorkspaceDataSchema.optional(),
  documentsData: DocumentsWorkspaceDataSchema.optional(),
  spreadsheetData: SpreadsheetWorkspaceDataSchema.optional(),
  developmentData: DevelopmentWorkspaceDataSchema.optional(),
});
export type WorkspaceDocument = z.infer<typeof WorkspaceDocumentSchema>;

export const WorkspaceContextSchema = z.object({
  schemaVersion: z.number().int().min(1),
  workspaceId: z.string().min(1),
  deviceId: z.string().min(1),
  deviceName: z.string().min(1).max(80).optional(),
  seq: z.number().int().nonnegative(),
  route: z.string().min(1).max(240),
  workflowStage: WorkflowStageSchema,
  selection: z.object({
    widgetIds: z.array(z.string()),
    inspectorTab: z.enum(["data", "layout", "style"]),
    activeProperty: z.string().optional(),
  }),
  viewport: z.object({
    zoom: z.number().min(0.4).max(2.5),
    centerX: z.number(),
    centerY: z.number(),
    semanticAnchorWidgetId: z.string().optional(),
    viewportClass: z.enum(["desktop", "tablet", "mobile"]).optional(),
  }),
  panels: z.object({
    expanded: z.array(z.string()),
    activePanel: z.string().optional(),
  }),
  navigation: z.object({
    filters: z.object({
      region: z.string().optional(),
      status: z.string().optional(),
      dateRange: z.string().optional(),
      segment: z.string().optional(),
      dataset: z.string().optional(),
    }),
    search: z.string().max(120).optional(),
  }),
  drafts: z.record(
    z.string(),
    z.object({
      title: z.string().max(140).optional(),
      datasetId: DatasetIdSchema.optional(),
      metric: z.string().max(80).optional(),
      groupBy: z.string().max(80).optional(),
      type: WidgetTypeSchema.optional(),
      noteText: z.string().max(2000).optional(),
      accentColor: z.string().max(32).optional(),
    })
  ),
  formulaScratchpad: z
    .object({
      expression: z.string().max(300),
      inputs: z.record(z.string(), z.number()),
    })
    .optional(),
  publishWizard: z
    .object({
      step: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
      answers: z.object({
        accessLevel: z.enum(["private", "workspace", "link"]).optional(),
        includeFormulaAudit: z.boolean().optional(),
        releaseNote: z.string().max(400).optional(),
        acknowledgedDemo: z.boolean().optional(),
      }),
    })
    .optional(),
  undoSummary: z.string().max(200).optional(),
  permissionSnapshot: WorkspaceRoleSchema.optional(),
  adapterState: z.record(z.string(), z.unknown()).optional(),
  updatedAtIso: z.string().optional(),
});
export type WorkspaceContext = z.infer<typeof WorkspaceContextSchema>;

export type ReportStatus = "restored" | "adapted" | "dropped" | "warning";

export interface ReportItem {
  code: string;
  category:
    | "ui_position"
    | "unsaved_work"
    | "workflow_stage"
    | "selection"
    | "calculations"
    | "navigation"
    | "permissions"
    | "partial_action"
    | "sync";
  field: string;
  label: string;
  message: string;
  status: ReportStatus;
  source?: string;
}

export interface DevicePendingItem {
  deviceId: string;
  deviceName: string;
  lastSeenAt: string;
  lastReportedPendingDocs: number | null;
  lastReportedContextSeq: number | null;
  lastReportedContextDirty: boolean | null;
  message: string;
}

export interface ResumePlan {
  selectedContextDeviceId?: string;
  selectedContextDeviceName?: string;
  selectedContextSyncedToCloud: boolean;
  selectedContextReceivedAt?: string;
  isStaleContext: boolean;
  applied: ReportItem[];
  adapted: ReportItem[];
  dropped: ReportItem[];
  warnings: ReportItem[];
  pendingElsewhere: DevicePendingItem[];
}

export type OutboxOperationStatus =
  | "queued"
  | "sending"
  | "retry_wait"
  | "conflict"
  | "error";

export interface OutboxOperation {
  operationId: string;
  workspaceId: string;
  expectedRevision: number;
  baseState: WorkspaceDocument;
  desiredState: WorkspaceDocument;
  changeSummary: string;
  deviceId: string;
  logicalOrder: number;
  status: OutboxOperationStatus;
  attempts: number;
  nextRetryAt: number | null;
  lastError: string | null;
  requestHash: string;
  createdAt: number;
}

export type SyncMachineState =
  | "idle"
  | "pending"
  | "syncing"
  | "synced"
  | "offline"
  | "conflict"
  | "error";

export interface PropertyConflict {
  path: string;
  widgetId?: string;
  widgetTitle?: string;
  kind: "property" | "delete_vs_edit" | "layout_overlap";
  baseValue: unknown;
  localValue: unknown;
  remoteValue: unknown;
  message: string;
}

export interface ConflictRecord {
  id: string;
  workspaceId: string;
  operationId: string;
  baseRevision: number;
  remoteRevision: number;
  remoteDeviceId?: string;
  remoteUpdatedAt?: string;
  base: WorkspaceDocument;
  local: WorkspaceDocument;
  remote: WorkspaceDocument;
  conflicts: PropertyConflict[];
  autoMerged: WorkspaceDocument;
  resolved: boolean;
  createdAt: number;
}

export interface CheckpointRecord {
  id: string;
  workspaceId: string;
  kind: "local_checkpoint" | "cloud_revision";
  revision: number;
  contextSeq?: number;
  deviceId: string;
  reason: string;
  cloudAcknowledged: boolean;
  document: WorkspaceDocument;
  createdAt: number;
}

export interface ContextSyncMeta {
  workspaceId: string;
  deviceId: string;
  contextSeq: number;
  lastAcknowledgedContextSeq: number;
  contextDirty: boolean;
  lastSyncedAt: string | null;
  lastError: string | null;
}

export interface CloudContextSnapshot {
  workspaceId: string;
  userId: string;
  deviceId: string;
  deviceName?: string;
  seq: number;
  payload: WorkspaceContext;
  receivedAt: string;
}

export interface RemoteDeviceStatus {
  deviceId: string;
  deviceName: string;
  lastSeenAt: string;
  lastReportedPendingDocs: number | null;
  lastReportedContextSeq: number | null;
  lastReportedContextDirty: boolean | null;
}

export type CommitResult =
  | { status: "saved"; newRevision: number; updatedAt?: string }
  | {
      status: "conflict";
      currentRevision: number;
      remoteState: WorkspaceDocument;
      remoteDeviceId?: string;
      remoteUpdatedAt?: string;
    }
  | { status: "error"; code: string; message: string };
