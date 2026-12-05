import { mergeDocument, type MergeResult } from "@/engine/conflict-resolver/merge";
import {
  validateAndAdaptContext,
  type ContextValidationOutput,
  type ValidationEnvironment,
  type ViewportClass,
} from "@/engine/context-validator/validator";
import {
  WORKSPACE_CONTEXT_SCHEMA_VERSION,
  WORKSPACE_DOC_SCHEMA_VERSION,
  WorkspaceContextSchema,
  WorkspaceDocumentSchema,
  type WorkspaceContext,
  type WorkspaceDocument,
} from "@/types/continuity";

export interface WorkspaceAdapter<TDoc = WorkspaceDocument, TCtx = WorkspaceContext> {
  readonly id: string;
  readonly docSchemaVersion: number;
  readonly contextSchemaVersion: number;
  validateDocument(raw: unknown): TDoc;
  validateContextPayload(raw: unknown): TCtx;
  migrateDocument(raw: unknown): TDoc;
  migrateContext(raw: unknown): TCtx;
  validateAndAdaptContext(
    doc: TDoc,
    ctx: TCtx,
    env: ValidationEnvironment
  ): ContextValidationOutput;
  mergeDocument(base: TDoc, local: TDoc, remote: TDoc): MergeResult;
}

export const StudioWorkspaceAdapter: WorkspaceAdapter = {
  id: "syncwave-studio",
  docSchemaVersion: WORKSPACE_DOC_SCHEMA_VERSION,
  contextSchemaVersion: WORKSPACE_CONTEXT_SCHEMA_VERSION,
  validateDocument(raw: unknown): WorkspaceDocument {
    return WorkspaceDocumentSchema.parse(raw);
  },
  validateContextPayload(raw: unknown): WorkspaceContext {
    return WorkspaceContextSchema.parse(raw);
  },
  migrateDocument(raw: unknown): WorkspaceDocument {
    if (typeof raw === "object" && raw !== null && !("schemaVersion" in raw)) {
      return WorkspaceDocumentSchema.parse({
        ...(raw as Record<string, unknown>),
        schemaVersion: WORKSPACE_DOC_SCHEMA_VERSION,
      });
    }
    return WorkspaceDocumentSchema.parse(raw);
  },
  migrateContext(raw: unknown): WorkspaceContext {
    if (typeof raw === "object" && raw !== null && !("schemaVersion" in raw)) {
      return WorkspaceContextSchema.parse({
        ...(raw as Record<string, unknown>),
        schemaVersion: WORKSPACE_CONTEXT_SCHEMA_VERSION,
      });
    }
    return WorkspaceContextSchema.parse(raw);
  },
  validateAndAdaptContext(
    doc: WorkspaceDocument,
    ctx: WorkspaceContext,
    env: ValidationEnvironment
  ): ContextValidationOutput {
    return validateAndAdaptContext(doc, ctx, env);
  },
  mergeDocument(
    base: WorkspaceDocument,
    local: WorkspaceDocument,
    remote: WorkspaceDocument
  ): MergeResult {
    return mergeDocument(base, local, remote);
  },
};

export function detectViewportClass(widthPx: number): ViewportClass {
  if (widthPx < 640) return "mobile";
  if (widthPx < 1024) return "tablet";
  return "desktop";
}
