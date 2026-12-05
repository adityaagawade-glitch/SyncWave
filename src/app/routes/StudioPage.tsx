import { ChevronDown, Lock, Plus, Redo2, Search, SlidersHorizontal, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ConflictResolverModal } from "@/components/continuity/ConflictResolverModal";
import { ContextInspector } from "@/components/continuity/ContextInspector";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { ReconstructionReport } from "@/components/continuity/ReconstructionReport";
import { ResumeCard } from "@/components/continuity/ResumeCard";
import { InspectorPanel } from "@/components/studio/InspectorPanel";
import { PublishWizard } from "@/components/studio/PublishWizard";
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
    addWidget,
    moveResizeWidget,
    duplicateWidget,
    deleteWidget,
  } = useSyncWaveStore();

  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  useEffect(() => {
    void loadWorkspace(targetId);
  }, [loadWorkspace, targetId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        if (e.shiftKey) {
          void redoDocument();
        } else {
          void undoDocument();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [redoDocument, undoDocument]);

  const readOnly = role === "viewer";
  const searchTerm = (context.navigation.search ?? "").trim().toLowerCase();
  const visibleWidgets = doc.widgets.filter((w) =>
    searchTerm ? w.title.toLowerCase().includes(searchTerm) : true
  );

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F3EF] pb-20">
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

        {/* Calm Studio Toolbar */}
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#272932] bg-[#121317] p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono-head text-sm font-semibold tracking-tight text-[#F4F3EF]">
              {doc.title}
            </h1>
            <nav aria-label="Workflow stages" className="flex flex-wrap gap-1 rounded-lg border border-[#272932] bg-[#0B0B0D] p-1">
              {STAGES.map((stage) => {
                const active = context.workflowStage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => void setWorkflowStage(stage)}
                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active ? "text-[#0B0B0D]" : "text-[#9B9DA6] hover:text-[#F4F3EF]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="studio-stage-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34, bounce: 0 }}
                        className="absolute inset-0 rounded-md bg-[#F4F3EF]"
                      />
                    )}
                    <span className="relative z-10">{stage}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#676973]" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search widgets"
                value={context.navigation.search ?? ""}
                onChange={(e) => void setSearch(e.target.value)}
                placeholder="Filter widgets…"
                className="h-8 w-36 rounded-md border border-[#272932] bg-[#18191F] pl-8 pr-2.5 text-base sm:text-xs text-[#F4F3EF] placeholder:text-[#676973] focus:border-[#E85D3F] focus:outline-none"
              />
            </label>

            <select
              aria-label="Region filter"
              value={context.navigation.filters.region ?? "All"}
              onChange={(e) =>
                void setFilters({ ...context.navigation.filters, region: e.target.value })
              }
              className="h-8 rounded-md border border-[#272932] bg-[#18191F] px-2.5 text-base sm:text-xs text-[#F4F3EF] focus:border-[#E85D3F] focus:outline-none"
            >
              <option value="All">All Regions</option>
              <option value="North America">North America</option>
              <option value="Europe">Europe</option>
              <option value="APAC">APAC</option>
              <option value="LATAM">LATAM</option>
            </select>

            <select
              aria-label="Date range filter"
              value={context.navigation.filters.dateRange ?? "Q4 Full"}
              onChange={(e) =>
                void setFilters({ ...context.navigation.filters, dateRange: e.target.value })
              }
              className="hidden sm:inline-block h-8 shrink-0 whitespace-nowrap rounded-md border border-[#272932] bg-[#18191F] px-2.5 text-xs text-[#F4F3EF] focus:border-[#E85D3F] focus:outline-none"
            >
              <option value="Q4 Full">Q4 Full</option>
              <option value="Oct–Nov">Oct–Nov</option>
              <option value="Dec Only">Dec Only</option>
            </select>

            <div className="flex items-center rounded-md border border-[#272932] bg-[#18191F]">
              <button
                type="button"
                aria-label="Undo change"
                title={undoStack.length > 0 ? `Undo: ${undoStack[undoStack.length - 1].summary}` : "Nothing to undo"}
                disabled={readOnly || undoStack.length === 0}
                onClick={() => void undoDocument()}
                className="p-1.5 text-[#9B9DA6] hover:text-[#F4F3EF] disabled:opacity-35 cursor-pointer"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Redo change"
                title={redoStack.length > 0 ? `Redo: ${redoStack[redoStack.length - 1].summary}` : "Nothing to redo"}
                disabled={readOnly || redoStack.length === 0}
                onClick={() => void redoDocument()}
                className="p-1.5 text-[#9B9DA6] hover:text-[#F4F3EF] disabled:opacity-35 cursor-pointer"
              >
                <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center rounded-md border border-[#272932] bg-[#18191F]">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() =>
                  void setViewportZoom(Math.max(0.6, Math.round((context.viewport.zoom - 0.1) * 10) / 10))
                }
                className="p-1.5 text-[#9B9DA6] hover:text-[#F4F3EF] cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="px-2 font-code text-[11px] tabular-nums text-[#9B9DA6]">
                {Math.round(context.viewport.zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() =>
                  void setViewportZoom(Math.min(1.5, Math.round((context.viewport.zoom + 0.1) * 10) / 10))
                }
                className="p-1.5 text-[#9B9DA6] hover:text-[#F4F3EF] cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {!readOnly && (
              <div className="relative z-40">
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
                      className="fixed inset-0 z-40"
                      aria-hidden="true"
                      onClick={() => setAddMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-9 z-50 w-40 rounded-lg border border-[#393C48] bg-[#18191F] p-1 shadow-2xl">
                      {WIDGET_TYPES.map((wt) => (
                        <button
                          key={wt.type}
                          type="button"
                          onClick={() => {
                            setAddMenuOpen(false);
                            void addWidget(wt.type);
                          }}
                          className="block w-full rounded-md px-2.5 py-1.5 text-left text-xs text-[#F4F3EF] hover:bg-[#272932] cursor-pointer"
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

        {/* Canvas + Quiet Right Inspector */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {context.workflowStage === "Publish" && <PublishWizard />}

            {visibleWidgets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#272932] bg-[#121317] p-8 text-center text-xs text-[#9B9DA6]">
                No widgets match &ldquo;{context.navigation.search}&rdquo;. Clear the search filter or add a widget.
              </div>
            ) : (
              <section
                aria-label="Dashboard Canvas"
                style={{
                  transform: `scale(${context.viewport.zoom})`,
                  transformOrigin: "top left",
                }}
                className="grid grid-cols-1 gap-4 md:grid-cols-12 touch-pan-y"
              >
                {visibleWidgets.map((widget) => (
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

          <div className="hidden lg:block">
            <InspectorPanel />
          </div>
        </div>
      </main>

      {/* Responsive Tablet/Phone Bottom Sheet Inspector */}
      {mobileInspectorOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 max-h-[70vh] overflow-y-auto rounded-t-2xl border-t border-[#393C48] bg-[#121317] p-4 shadow-2xl lg:hidden">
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
