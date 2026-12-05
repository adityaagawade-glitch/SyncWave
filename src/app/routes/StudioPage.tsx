import {
  CheckCircle2,
  ChevronDown,
  Hand,
  Lock,
  Plus,
  Redo2,
  Search,
  SlidersHorizontal,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ConflictResolverModal } from "@/components/continuity/ConflictResolverModal";
import { ContextInspector } from "@/components/continuity/ContextInspector";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { ReconstructionReport } from "@/components/continuity/ReconstructionReport";
import { ResumeCard } from "@/components/continuity/ResumeCard";
import { InspectorPanel } from "@/components/studio/InspectorPanel";
import { PublishWizard } from "@/components/studio/PublishWizard";
import { UniversalWorkspaceSurface } from "@/components/studio/UniversalWorkspaceSurface";
import { WidgetCard } from "@/components/studio/WidgetCard";
import { TactileButton } from "@/components/ui/TactileButton";
import { UndoNotice } from "@/components/ui/UndoNotice";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { DashboardWidget, WorkflowStage } from "@/types/continuity";

const STAGES: WorkflowStage[] = ["Data", "Layout", "Style", "Review", "Publish"];
const WIDGET_TYPES: { type: DashboardWidget["type"]; label: string }[] = [
  { type: "kpi", label: "KPI Metric" },
  { type: "bar_chart", label: "Bar Chart" },
  { type: "line_chart", label: "Line Chart" },
  { type: "table", label: "Data Table" },
  { type: "note", label: "Ops Note" },
];

export function StudioPage() {
  const { workspaceId } = useParams();
  const [searchParams] = useSearchParams();
  const targetId = workspaceId ?? searchParams.get("ws") ?? DEMO_WORKSPACE_ID;

  const {
    document: doc,
    context,
    role,
    lastUndoNotice,
    undoStack,
    redoStack,
    clearUndoNotice,
    triggerUndoNotice,
    undoDocument,
    redoDocument,
    loadWorkspace,
    setWorkflowStage,
    selectWidget,
    setFilters,
    setSearch,
    setViewportZoom,
    setViewportPan,
    resetViewport,
    addWidget,
    moveResizeWidget,
    reorderWidget,
    duplicateWidget,
    deleteWidget,
    commitDraftsToDocument,
  } = useSyncWaveStore();

  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [panMode, setPanMode] = useState(false);
  const [panDelta, setPanDelta] = useState<{ x: number; y: number } | null>(null);
  const panOrigin = useRef<{ ptrX: number; ptrY: number; startX: number; startY: number } | null>(null);

  useEffect(() => {
    void loadWorkspace(targetId);
  }, [loadWorkspace, targetId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) void redoDocument();
        else void undoDocument();
      } else if (e.key.toLowerCase() === "h" && !e.ctrlKey && !e.metaKey) {
        setPanMode((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [redoDocument, undoDocument]);

  const readOnly = role === "viewer";
  const searchTerm = (context.navigation.search ?? "").trim().toLowerCase();
  const datasetFilter = context.navigation.filters.dataset ?? "all";
  const visibleWidgets = doc.widgets.filter((w) => {
    const matchSearch = searchTerm ? w.title.toLowerCase().includes(searchTerm) : true;
    const matchDataset =
      datasetFilter === "all" ? true : (w.datasetId ?? "note") === datasetFilter;
    return matchSearch && matchDataset;
  });

  const panX = panDelta ? panDelta.x : context.viewport.centerX ?? 0;
  const panY = panDelta ? panDelta.y : context.viewport.centerY ?? 0;
  const draftCount = Object.keys(context.drafts).length;

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F5F7FA] pb-20">
      <ContinuityRail />
      <ResumeCard />
      <ReconstructionReport />
      <ContextInspector />
      <ConflictResolverModal />

      <main className="mx-auto max-w-[1600px] px-4 pt-4">
        {readOnly && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-[#E59A2B]/40 bg-[#E59A2B]/10 px-3.5 py-2 text-xs text-[#F5C065]">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              <strong>Viewer mode active:</strong> Document commits are locked by server role; unsaved drafts remain preserved locally.
            </span>
          </div>
        )}

        {/* Calm Liquid Glass Studio Toolbar */}
        <div className="liquid-glass-surface mb-4 flex flex-col gap-3 rounded-2xl p-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono-head text-sm font-semibold tracking-tight text-[#F5F7FA]">
              {doc.title}
            </h1>
            <nav aria-label="Workflow stages" className="flex flex-wrap gap-1 rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-1">
              {STAGES.map((stage) => {
                const active = context.workflowStage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => void setWorkflowStage(stage)}
                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active ? "text-[#090A0C]" : "text-[#BFC6D1] hover:text-[#F5F7FA]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="studio-stage-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34, bounce: 0 }}
                        className="absolute inset-0 rounded-md bg-[#F5F7FA]"
                      />
                    )}
                    <span className="relative z-10">{stage}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#676973]" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search widgets"
                value={context.navigation.search ?? ""}
                onChange={(e) => void setSearch(e.target.value)}
                placeholder="Filter…"
                className="h-8 w-28 rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F] pl-8 pr-2 text-base sm:text-xs text-[#F5F7FA] placeholder:text-[#676973] focus:border-[#C65A35] focus:outline-none"
              />
            </label>

            <div className="relative shrink-0">
              <select
                aria-label="Region filter"
                value={context.navigation.filters.region ?? "All"}
                onChange={(e) =>
                  void setFilters({ ...context.navigation.filters, region: e.target.value })
                }
                className="h-8 appearance-none whitespace-nowrap rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F] pl-2.5 pr-7 text-base sm:text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none cursor-pointer"
              >
                <option value="All">All Regions</option>
                <option value="North America">North America</option>
                <option value="Europe">Europe</option>
                <option value="APAC">APAC</option>
                <option value="LATAM">LATAM</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-3 w-3 text-[#676973]" aria-hidden="true" />
            </div>

            <div className="relative hidden shrink-0 sm:block">
              <select
                aria-label="Date range filter"
                value={context.navigation.filters.dateRange ?? "Q4 Full"}
                onChange={(e) =>
                  void setFilters({ ...context.navigation.filters, dateRange: e.target.value })
                }
                className="h-8 appearance-none whitespace-nowrap rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F] pl-2.5 pr-7 text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none cursor-pointer"
              >
                <option value="Q4 Full">Q4 Full</option>
                <option value="Oct–Nov">Oct–Nov</option>
                <option value="Dec Only">Dec Only</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-3 w-3 text-[#676973]" aria-hidden="true" />
            </div>

            <div className="relative hidden shrink-0 md:block">
              <select
                aria-label="Segment filter"
                value={context.navigation.filters.segment ?? "All"}
                onChange={(e) =>
                  void setFilters({ ...context.navigation.filters, segment: e.target.value })
                }
                className="h-8 appearance-none whitespace-nowrap rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F] pl-2.5 pr-7 text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none cursor-pointer"
              >
                <option value="All">All Segments</option>
                <option value="Enterprise">Enterprise</option>
                <option value="Mid-Market">Mid-Market</option>
                <option value="SMB">SMB</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-3 w-3 text-[#676973]" aria-hidden="true" />
            </div>

            <div className="relative hidden shrink-0 lg:block">
              <select
                aria-label="Dataset filter"
                value={datasetFilter}
                onChange={(e) =>
                  void setFilters({ ...context.navigation.filters, dataset: e.target.value })
                }
                className="h-8 appearance-none whitespace-nowrap rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F] pl-2.5 pr-7 text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none cursor-pointer"
              >
                <option value="all">All Datasets</option>
                <option value="q4_sales">q4_sales</option>
                <option value="payment_status">payment_status</option>
                <option value="support_tickets">support_tickets</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-3 w-3 text-[#676973]" aria-hidden="true" />
            </div>

            <div className="flex items-center rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F]">
              <button
                type="button"
                aria-label="Undo change"
                title={undoStack.length > 0 ? `Undo: ${undoStack[undoStack.length - 1].summary}` : "Nothing to undo"}
                disabled={readOnly || undoStack.length === 0}
                onClick={() => void undoDocument()}
                className="p-1.5 text-[#BFC6D1] hover:text-[#F5F7FA] disabled:opacity-35 cursor-pointer"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Redo change"
                title={redoStack.length > 0 ? `Redo: ${redoStack[redoStack.length - 1].summary}` : "Nothing to redo"}
                disabled={readOnly || redoStack.length === 0}
                onClick={() => void redoDocument()}
                className="p-1.5 text-[#BFC6D1] hover:text-[#F5F7FA] disabled:opacity-35 cursor-pointer"
              >
                <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F]">
              <button
                type="button"
                aria-label="Toggle Pan Mode"
                aria-pressed={panMode}
                title="Pan canvas (H)"
                onClick={() => setPanMode((v) => !v)}
                className={`p-1.5 cursor-pointer rounded-l-md transition-colors ${
                  panMode ? "bg-[#F5F7FA] text-[#090A0C]" : "text-[#BFC6D1] hover:text-[#F5F7FA]"
                }`}
              >
                <Hand className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() =>
                  void setViewportZoom(Math.max(0.6, Math.round((context.viewport.zoom - 0.1) * 10) / 10))
                }
                className="p-1.5 text-[#BFC6D1] hover:text-[#F5F7FA] cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                title="Reset zoom and pan"
                onClick={() => void resetViewport()}
                className="px-2 font-code text-[11px] tabular-nums text-[#BFC6D1] hover:text-[#F5F7FA] cursor-pointer"
              >
                {Math.round(context.viewport.zoom * 100)}%
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() =>
                  void setViewportZoom(Math.min(1.5, Math.round((context.viewport.zoom + 0.1) * 10) / 10))
                }
                className="p-1.5 text-[#BFC6D1] hover:text-[#F5F7FA] cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {!readOnly && (
              <div className="relative z-20">
                <TactileButton
                  size="sm"
                  variant="secondary"
                  aria-expanded={addMenuOpen}
                  onClick={() => setAddMenuOpen((v) => !v)}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add
                  <ChevronDown className="h-3 w-3 opacity-70" aria-hidden="true" />
                </TactileButton>
                {addMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      aria-hidden="true"
                      onClick={() => setAddMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-9 z-30 w-40 rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-1 shadow-2xl">
                      {WIDGET_TYPES.map((wt) => (
                        <button
                          key={wt.type}
                          type="button"
                          onClick={() => {
                            setAddMenuOpen(false);
                            void addWidget(wt.type);
                          }}
                          className="block w-full rounded-md px-2.5 py-1.5 text-left text-xs text-[#F5F7FA] hover:bg-[rgba(191,198,209,0.18)] cursor-pointer"
                        >
                          {wt.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            <TactileButton
              size="sm"
              variant="secondary"
              className="lg:hidden"
              onClick={() => setMobileInspectorOpen(!mobileInspectorOpen)}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Inspector
            </TactileButton>
          </div>
        </div>

        {/* Review Stage Summary Bar */}
        {context.workflowStage === "Review" && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#B8F34A]" aria-hidden="true" />
              <span>
                <strong>Pre-Publish Review:</strong> {doc.widgets.length} widget(s) configured ·{" "}
                {draftCount > 0 ? `${draftCount} uncommitted inspector draft(s)` : "all inspector edits committed"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {draftCount > 0 && !readOnly && (
                <TactileButton
                  size="sm"
                  variant="secondary"
                  onClick={() => void commitDraftsToDocument()}
                >
                  Commit Drafts ({draftCount})
                </TactileButton>
              )}
              <TactileButton
                size="sm"
                variant="primary"
                onClick={() => void setWorkflowStage("Publish")}
              >
                Proceed to Publish
              </TactileButton>
            </div>
          </div>
        )}

        {/* Workspace Body: Analytics Grid + Inspector OR Universal Adapter Surface */}
        {(doc.workspaceType ?? "analytics") !== "analytics" ? (
          <UniversalWorkspaceSurface />
        ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {context.workflowStage === "Publish" && <PublishWizard />}

            <div
              onPointerDown={(e) => {
                if (!panMode) return;
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                panOrigin.current = {
                  ptrX: e.clientX,
                  ptrY: e.clientY,
                  startX: panX,
                  startY: panY,
                };
              }}
              onPointerMove={(e) => {
                if (!panMode || !panOrigin.current) return;
                const dx = e.clientX - panOrigin.current.ptrX;
                const dy = e.clientY - panOrigin.current.ptrY;
                setPanDelta({
                  x: Math.round(Math.max(-400, Math.min(400, panOrigin.current.startX + dx))),
                  y: Math.round(Math.max(-300, Math.min(300, panOrigin.current.startY + dy))),
                });
              }}
              onPointerUp={() => {
                if (!panMode || !panOrigin.current) return;
                panOrigin.current = null;
                if (panDelta) {
                  void setViewportPan(panDelta.x, panDelta.y);
                  setPanDelta(null);
                }
              }}
              style={{
                backgroundImage: "radial-gradient(#20222A 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
              className={`min-h-[540px] overflow-auto rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4 ${
                panMode ? "cursor-grab active:cursor-grabbing touch-none" : ""
              }`}
            >
              {visibleWidgets.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-8 text-center text-xs text-[#BFC6D1]">
                  No widgets match the active filters. Clear search/dataset filters or add a widget.
                </div>
              ) : (
                <section
                  aria-label="Dashboard Canvas"
                  style={{
                    transform: `translate3d(${panX}px, ${panY}px, 0) scale(${context.viewport.zoom})`,
                    transformOrigin: "top left",
                  }}
                  className="grid grid-cols-1 gap-4 md:grid-cols-12"
                >
                  {visibleWidgets.map((widget, idx) => (
                    <WidgetCard
                      key={widget.id}
                      widget={widget}
                      draft={context.drafts[widget.id]}
                      selected={context.selection.widgetIds.includes(widget.id)}
                      filters={context.navigation.filters}
                      readOnly={readOnly}
                      onSelect={() => void selectWidget(widget.id)}
                      onDuplicate={() => void duplicateWidget(widget.id)}
                      onDelete={() => void deleteWidget(widget.id)}
                      onMoveUp={
                        idx > 0 ? () => void reorderWidget(widget.id, "up") : undefined
                      }
                      onMoveDown={
                        idx < visibleWidgets.length - 1
                          ? () => void reorderWidget(widget.id, "down")
                          : undefined
                      }
                      onResizeWidth={(nextW) =>
                        void moveResizeWidget(widget.id, widget.x, widget.y, nextW, widget.h)
                      }
                      onNudgeColumn={(deltaX) =>
                        void moveResizeWidget(
                          widget.id,
                          Math.max(0, Math.min(8, widget.x + deltaX)),
                          widget.y,
                          widget.w,
                          widget.h
                        )
                      }
                    />
                  ))}
                </section>
              )}
            </div>
          </div>

          <div className="hidden lg:block">
            <InspectorPanel />
          </div>
        </div>
        )}
      </main>

      {mobileInspectorOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 max-h-[70vh] overflow-y-auto rounded-t-2xl border-t border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4 shadow-2xl lg:hidden">
          <div className="mb-2 flex justify-end">
            <TactileButton
              size="sm"
              variant="ghost"
              onClick={() => setMobileInspectorOpen(false)}
            >
              Close
            </TactileButton>
          </div>
          <InspectorPanel />
        </div>
      )}

      <AnimatePresence>
        {lastUndoNotice && (
          <UndoNotice
            key={lastUndoNotice.id}
            message={lastUndoNotice.message}
            onExpire={clearUndoNotice}
            onUndo={() => void triggerUndoNotice()}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
