import {
  WORKSPACE_CONTEXT_SCHEMA_VERSION,
  WORKSPACE_DOC_SCHEMA_VERSION,
  type DatasetId,
  type WorkspaceContext,
  type WorkspaceDocument,
} from "@/types/continuity";

export const DEMO_WORKSPACE_ID = "00000000-0000-4000-8000-000000000001";
export const WIDGET_REVENUE_REGION_ID = "11111111-1111-4111-8111-111111111101";
export const WIDGET_KPI_ARR_ID = "11111111-1111-4111-8111-111111111102";
export const WIDGET_PAYMENT_STATUS_ID = "11111111-1111-4111-8111-111111111103";
export const WIDGET_SUPPORT_TABLE_ID = "11111111-1111-4111-8111-111111111104";
export const WIDGET_EXEC_NOTE_ID = "11111111-1111-4111-8111-111111111105";

export interface SalesRow {
  region: string;
  month: string;
  revenue: number;
  target: number;
  deals: number;
}

export interface PaymentStatusRow {
  status: "Settled" | "Pending" | "Overdue" | "Disputed";
  count: number;
  amount: number;
}

export interface SupportTicketRow {
  category: string;
  openCount: number;
  resolvedCount: number;
  avgResolutionHours: number;
}

export const BUNDLED_DATASETS: {
  q4_sales: SalesRow[];
  payment_status: PaymentStatusRow[];
  support_tickets: SupportTicketRow[];
} = {
  q4_sales: [
    { region: "North America", month: "Oct", revenue: 142000, target: 135000, deals: 34 },
    { region: "North America", month: "Nov", revenue: 158000, target: 145000, deals: 39 },
    { region: "North America", month: "Dec", revenue: 184000, target: 165000, deals: 45 },
    { region: "Europe", month: "Oct", revenue: 96000, target: 92000, deals: 22 },
    { region: "Europe", month: "Nov", revenue: 109000, target: 100000, deals: 26 },
    { region: "Europe", month: "Dec", revenue: 126000, target: 118000, deals: 31 },
    { region: "APAC", month: "Oct", revenue: 74000, target: 70000, deals: 19 },
    { region: "APAC", month: "Nov", revenue: 88000, target: 82000, deals: 24 },
    { region: "APAC", month: "Dec", revenue: 104000, target: 95000, deals: 29 },
    { region: "LATAM", month: "Oct", revenue: 41000, target: 40000, deals: 11 },
    { region: "LATAM", month: "Nov", revenue: 47000, target: 45000, deals: 13 },
    { region: "LATAM", month: "Dec", revenue: 56000, target: 52000, deals: 16 },
  ],
  payment_status: [
    { status: "Settled", count: 286, amount: 984000 },
    { status: "Pending", count: 42, amount: 148000 },
    { status: "Overdue", count: 14, amount: 54000 },
    { status: "Disputed", count: 5, amount: 22000 },
  ],
  support_tickets: [
    { category: "Billing & Invoices", openCount: 12, resolvedCount: 94, avgResolutionHours: 4.2 },
    { category: "API & Webhooks", openCount: 18, resolvedCount: 67, avgResolutionHours: 6.8 },
    { category: "SSO & Permissions", openCount: 7, resolvedCount: 41, avgResolutionHours: 5.1 },
    { category: "Data Exports", openCount: 9, resolvedCount: 53, avgResolutionHours: 3.4 },
  ],
};

export const DATASET_WHITELIST_FIELDS: Record<DatasetId, string[]> = {
  q4_sales: ["revenue", "target", "deals"],
  payment_status: ["count", "amount"],
  support_tickets: ["openCount", "resolvedCount", "avgResolutionHours"],
};

export function createSeededDocument(workspaceId = DEMO_WORKSPACE_ID): WorkspaceDocument {
  return {
    schemaVersion: WORKSPACE_DOC_SCHEMA_VERSION,
    workspaceId,
    title: "Q4 Revenue Overview",
    widgets: [
      {
        id: WIDGET_KPI_ARR_ID,
        type: "kpi",
        title: "Q4 Gross Revenue",
        datasetId: "q4_sales",
        metric: "revenue",
        groupBy: "region",
        accentColor: "#F4F3EF",
        x: 0,
        y: 0,
        w: 4,
        h: 2,
      },
      {
        id: WIDGET_REVENUE_REGION_ID,
        type: "bar_chart",
        title: "Revenue by region",
        datasetId: "q4_sales",
        metric: "revenue",
        groupBy: "region",
        accentColor: "#E85D3F",
        x: 4,
        y: 0,
        w: 8,
        h: 4,
      },
      {
        id: WIDGET_PAYMENT_STATUS_ID,
        type: "line_chart",
        title: "Monthly Revenue Trend",
        datasetId: "q4_sales",
        metric: "revenue",
        groupBy: "month",
        accentColor: "#30A46C",
        x: 0,
        y: 2,
        w: 4,
        h: 3,
      },
      {
        id: WIDGET_SUPPORT_TABLE_ID,
        type: "table",
        title: "Support Ticket Resolution",
        datasetId: "support_tickets",
        metric: "avgResolutionHours",
        groupBy: "category",
        x: 4,
        y: 4,
        w: 8,
        h: 3,
      },
      {
        id: WIDGET_EXEC_NOTE_ID,
        type: "note",
        title: "Q4 Ops Summary",
        noteText:
          "Q4 executive operations summary: regional targets locked across NA, EMEA, APAC, and LATAM. Edit inspector fields, apply filters, run formulas, or publish an immutable snapshot.",
        x: 0,
        y: 5,
        w: 4,
        h: 2,
      },
    ],
    datasets: [
      { id: "q4_sales", name: "Q4 Sales by Region & Month", fields: ["region", "month", "revenue", "target", "deals"] },
      { id: "payment_status", name: "Payment Status Summaries", fields: ["status", "count", "amount"] },
      { id: "support_tickets", name: "Support Ticket Categories", fields: ["category", "openCount", "resolvedCount", "avgResolutionHours"] },
    ],
    committedFormulas: [
      {
        id: "formula-target-attainment",
        label: "Target Attainment %",
        expression: "(revenue / target) * 100",
        inputs: { revenue: 1225000, target: 1129000 },
        lastResult: 108.5031,
      },
    ],
    publishState: {
      status: "draft",
      mode: "demo",
    },
  };
}

export function createDefaultContext(
  workspaceId: string,
  deviceId: string,
  deviceName = "This Browser"
): WorkspaceContext {
  return {
    schemaVersion: WORKSPACE_CONTEXT_SCHEMA_VERSION,
    workspaceId,
    deviceId,
    deviceName,
    seq: 0,
    route: `/app/workspaces/${workspaceId}`,
    workflowStage: "Data",
    selection: {
      widgetIds: [],
      inspectorTab: "data",
    },
    viewport: {
      zoom: 1,
      centerX: 0,
      centerY: 0,
      viewportClass: "desktop",
    },
    panels: {
      expanded: ["inspector", "rail"],
    },
    navigation: {
      filters: {},
      search: "",
    },
    drafts: {},
    formulaScratchpad: {
      expression: "(revenue - target) / target * 100",
      inputs: { revenue: 1225000, target: 1129000 },
    },
    publishWizard: {
      step: 1,
      answers: {
        accessLevel: "workspace",
        includeFormulaAudit: true,
        releaseNote: "",
        acknowledgedDemo: false,
      },
    },
    permissionSnapshot: "owner",
    updatedAtIso: new Date().toISOString(),
  };
}
