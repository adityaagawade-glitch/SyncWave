import { Lock, Plus, Search, SlidersHorizontal, ZoomIn, ZoomOut } from "lucide-react";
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
import { HoldToConfirmButton } from "@/components/ui/HoldToConfirmButton";
import { TactileButton } from "@/components/ui/TactileButton";
import { UndoNotice } from "@/components/ui/UndoNotice";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { WorkflowStage } from "@/types/continuity";

const STAGES: WorkflowStage[] = ["Data", "Layout", "Style", "Review", "Publish"];

export function StudioPage() {
  const { workspaceId } = useParams();
  const [searchParams] = useSearchParams();
  const targetId = workspaceId ?? searchParams.get("ws") ?? DEMO_WORKSPACE_ID;

  const {
    document,
    context,
    role,
    lastUndoNotice,
    clearUndoNotice,
    triggerUndoNotice,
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
    resetDemoData,
  } = useSyncWaveStore();

  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  useEffect(() => {
    void loadWorkspace(targetId);
  }, [loadWorkspace, targetId]);

  const readOnly = role === "viewer";
  const searchTerm = (context.navigation.search ?? "").trim().toLowerCase();
  const visibleWidgets = document.widgets.filter((w) =>
    searchTerm ? w.title.toLowerCase().includes(searchTerm) : true
  );

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] pb-20">
      <ContinuityRail />
      <ResumeCard />
      <ReconstructionReport />
      <ContextInspector />
      <ConflictResolverModal />

      <main className="mx-auto max-w-[1600px] px-4 pt-4">
        {readOnly && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
            <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <span>
              <strong>Viewer mode active:</strong> Document edits are locked by server role, while your unsaved inspector drafts remain safely preserved in local context.
            </span>
          </div>
        )}

        {/* Top Studio Toolbar: Workflow Stages + Filters + Demo Reset */}
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#2A3752] bg-[#0F172A] p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="mr-2 font-mono-head text-sm font-semibold text-white">
              {document.title}
            </h1>
            <nav aria-label="Workflow stages" className="flex flex-wrap gap-1 rounded-lg bg-[#161F33] p-1">
              {STAGES.map((stage) => {
                const active = context.workflowStage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => void setWorkflowStage(stage)}
                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active ? "text-white" : "text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="studio-stage-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34, bounce: 0 }}
                        className="absolute inset-0 rounded-md bg-[#3B82F6]"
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
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search widgets"
                value={context.navigation.search ?? ""}
                onChange={(e) => void setSearch(e.target.value)}
                placeholder="Filter widgets…"
                className="h-8 w-40 rounded-md border border-[#334155] bg-[#161F33] pl-8 pr-2.5 text-base sm:text-xs text-white placeholder:text-[#64748B] focus:border-blue-400 focus:outline-none"
              />
            </label>

            <select
              aria-label="Region filter"
              value={context.navigation.filters.region ?? "All"}
              onChange={(e) =>
                void setFilters({ ...context.navigation.filters, region: e.target.value })
              }
              className="h-8 rounded-md border border-[#334155] bg-[#161F33] px-2.5 text-base sm:text-xs text-white"
            >
              <option value="All">All Regions</option>
              <option value="North America">North America</option>
              <option value="Europe">Europe</option>
              <option value="APAC">APAC</option>
              <option value="LATAM">LATAM</option>
            </select>

            <div className="flex items-center rounded-md border border-[#334155] bg-[#161F33]">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() =>
                  void setViewportZoom(Math.max(0.6, Math.round((context.viewport.zoom - 0.1) * 10) / 10))
                }
                className="p-1.5 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="px-2 font-mono-head text-[11px] tabular-nums text-[#CBD5E1]">
                {Math.round(context.viewport.zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() =>
                  void setViewportZoom(Math.min(1.5, Math.round((context.viewport.zoom + 0.1) * 10) / 10))
                }
                className="p-1.5 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {!readOnly && (
              <TactileButton
                size="sm"
                variant="secondary"
                onClick={() => void addWidget("kpi")}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add KPI
              </TactileButton>
            )}

            <HoldToConfirmButton
              label="Hold to Reset Demo"
              onConfirm={() => void resetDemoData()}
            />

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

        {/* Main Studio Grid + Desktop Inspector */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {context.workflowStage === "Publish" && <PublishWizard />}

            {visibleWidgets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#2A3752] bg-[#0F172A]/60 p-8 text-center text-xs text-[#94A3B8]">
                No widgets match filter &ldquo;{context.navigation.search}&rdquo;. Clear the search filter or add a new widget.
              </div>
            ) : (
              <section
                aria-label="Dashboard Canvas"
                style={{
                  transform: `scale(${context.viewport.zoom})`,
                  transformOrigin: "top left",
                }}
                className="grid grid-cols-1 gap-4 md:grid-cols-12"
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

      {/* Tablet/Mobile Bottom Sheet Inspector Adaptation */}
      {mobileInspectorOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 max-h-[70vh] overflow-y-auto rounded-t-2xl border-t border-[#3B4C6E] bg-[#0F172A] p-4 shadow-2xl lg:hidden">
          <div className="mb-2 flex justify-end">
            <TactileButton
              size="sm"
              variant="ghost"
              onClick={() => setMobileInspectorOpen(false)}
            >
              Close Sheet
            </TactileButton>
          </div>
          <InspectorPanel />
        </div>
      )}

      {/* Floating Tactile Undo Notification */}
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
