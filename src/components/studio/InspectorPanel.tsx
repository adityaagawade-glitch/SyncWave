import { Calculator, Check, RotateCcw } from "lucide-react";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { TactileButton } from "@/components/ui/TactileButton";
import { evaluateSafeFormula } from "@/engine/workspace-adapter/formula-parser";
import { DATASET_WHITELIST_FIELDS } from "@/engine/workspace-adapter/seed-data";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { DatasetId, WidgetType } from "@/types/continuity";

export function InspectorPanel() {
  const {
    document,
    context,
    role,
    setInspectorTab,
    updateDraft,
    discardDraft,
    commitDraftsToDocument,
    moveResizeWidget,
    updateFormulaScratchpad,
  } = useSyncWaveStore();

  const readOnly = role === "viewer";
  const selectedId = context.selection.widgetIds[0];
  const widget = document.widgets.find((w) => w.id === selectedId);
  const draft = widget ? context.drafts[widget.id] : undefined;
  const hasDraft = Boolean(draft && Object.keys(draft).length > 0);
  const totalDrafts = Object.keys(context.drafts).length;

  const allowedFormulaIdents = Array.from(
    new Set(Object.values(DATASET_WHITELIST_FIELDS).flat())
  );
  const formulaExpr = context.formulaScratchpad?.expression ?? "";
  const formulaInputs = context.formulaScratchpad?.inputs ?? {
    revenue: 1225000,
    target: 1129000,
  };
  const formulaEval = formulaExpr.trim()
    ? evaluateSafeFormula(formulaExpr, formulaInputs, allowedFormulaIdents)
    : null;

  const handleDiscard = () => {
    if (!widget || !hasDraft) return;
    void discardDraft(widget.id);
  };

  return (
    <aside
      aria-label="Workspace Inspector"
      className="flex flex-col gap-4 rounded-xl border border-[#2A3752] bg-[#0F172A] p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-mono-head text-sm font-semibold text-white">
            Inspector
          </h2>
          <p className="text-[11px] text-[#94A3B8]">
            Edits here are drafts (Context layer) until committed.
          </p>
        </div>
        {totalDrafts > 0 && !readOnly && (
          <TactileButton
            size="sm"
            variant="primary"
            onClick={() => void commitDraftsToDocument()}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Commit ({totalDrafts})
          </TactileButton>
        )}
      </div>

      {/* Tabs */}
      <ChordTabs
        ariaLabel="Inspector property category"
        value={context.selection.inspectorTab}
        onValueChange={(tab) => void setInspectorTab(tab)}
        items={[
          { value: "data", label: "Data" },
          { value: "layout", label: "Layout" },
          { value: "style", label: "Style" },
        ]}
      />

      {!widget ? (
        <div className="rounded-lg border border-dashed border-[#2A3752] bg-[#161F33]/50 p-4 text-xs text-[#94A3B8]">
          Select any widget on the canvas to inspect its Data, Layout, or Style properties.
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-blue-300">
              {widget.title}
            </span>
            {hasDraft && !readOnly && (
              <button
                type="button"
                onClick={handleDiscard}
                className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Discard draft
              </button>
            )}
          </div>

          {context.selection.inspectorTab === "data" && (
            <div className="space-y-2.5">
              <label className="block text-xs">
                <span className="mb-1 block text-[#94A3B8]">
                  Widget title {draft?.title !== undefined && <em className="text-amber-300">(draft)</em>}
                </span>
                <input
                  type="text"
                  disabled={readOnly}
                  value={draft?.title ?? widget.title}
                  onChange={(e) =>
                    void updateDraft(widget.id, { title: e.target.value })
                  }
                  className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white focus:border-blue-400 focus:outline-none disabled:opacity-60"
                />
              </label>

              {widget.type !== "note" ? (
                <>
                  <label className="block text-xs">
                    <span className="mb-1 block text-[#94A3B8]">Dataset</span>
                    <select
                      disabled={readOnly}
                      value={draft?.datasetId ?? widget.datasetId ?? "q4_sales"}
                      onChange={(e) =>
                        void updateDraft(widget.id, {
                          datasetId: e.target.value as DatasetId,
                        })
                      }
                      className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white focus:border-blue-400 focus:outline-none"
                    >
                      <option value="q4_sales">Q4 Sales (Region & Month)</option>
                      <option value="payment_status">Payment Status</option>
                      <option value="support_tickets">Support Tickets</option>
                    </select>
                  </label>

                  <label className="block text-xs">
                    <span className="mb-1 block text-[#94A3B8]">Metric</span>
                    <select
                      disabled={readOnly}
                      value={draft?.metric ?? widget.metric ?? "revenue"}
                      onChange={(e) =>
                        void updateDraft(widget.id, { metric: e.target.value })
                      }
                      className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white focus:border-blue-400 focus:outline-none"
                    >
                      <option value="revenue">Revenue ($)</option>
                      <option value="target">Target ($)</option>
                      <option value="deals">Deals Count</option>
                      <option value="avgResolutionHours">Avg Resolution (hrs)</option>
                    </select>
                  </label>

                  <label className="block text-xs">
                    <span className="mb-1 block text-[#94A3B8]">Grouping</span>
                    <select
                      disabled={readOnly}
                      value={draft?.groupBy ?? widget.groupBy ?? "region"}
                      onChange={(e) =>
                        void updateDraft(widget.id, { groupBy: e.target.value })
                      }
                      className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white focus:border-blue-400 focus:outline-none"
                    >
                      <option value="region">Region</option>
                      <option value="month">Month</option>
                      <option value="category">Category</option>
                    </select>
                  </label>
                </>
              ) : (
                <label className="block text-xs">
                  <span className="mb-1 block text-[#94A3B8]">Note text</span>
                  <textarea
                    rows={4}
                    disabled={readOnly}
                    value={draft?.noteText ?? widget.noteText ?? ""}
                    onChange={(e) =>
                      void updateDraft(widget.id, { noteText: e.target.value })
                    }
                    className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white focus:border-blue-400 focus:outline-none"
                  />
                </label>
              )}
            </div>
          )}

          {context.selection.inspectorTab === "layout" && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label>
                <span className="mb-1 block text-[#94A3B8]">Col X (0–11)</span>
                <input
                  type="number"
                  min={0}
                  max={11}
                  disabled={readOnly}
                  value={widget.x}
                  onChange={(e) =>
                    void moveResizeWidget(
                      widget.id,
                      Number(e.target.value),
                      widget.y,
                      widget.w,
                      widget.h
                    )
                  }
                  className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white tabular-nums"
                />
              </label>
              <label>
                <span className="mb-1 block text-[#94A3B8]">Width (1–12)</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  disabled={readOnly}
                  value={widget.w}
                  onChange={(e) =>
                    void moveResizeWidget(
                      widget.id,
                      widget.x,
                      widget.y,
                      Number(e.target.value),
                      widget.h
                    )
                  }
                  className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white tabular-nums"
                />
              </label>
            </div>
          )}

          {context.selection.inspectorTab === "style" && (
            <div className="space-y-2.5 text-xs">
              <label className="block">
                <span className="mb-1 block text-[#94A3B8]">Widget type</span>
                <select
                  disabled={readOnly}
                  value={draft?.type ?? widget.type}
                  onChange={(e) =>
                    void updateDraft(widget.id, { type: e.target.value as WidgetType })
                  }
                  className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="kpi">KPI Card</option>
                  <option value="bar_chart">Bar Chart</option>
                  <option value="line_chart">Line Chart</option>
                  <option value="table">Data Table</option>
                  <option value="note">Text Note</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-[#94A3B8]">Accent color</span>
                <div className="flex gap-2">
                  {["#3B82F6", "#6366F1", "#22C55E", "#F59E0B"].map((color) => (
                    <button
                      key={color}
                      type="button"
                      disabled={readOnly}
                      aria-label={`Select accent ${color}`}
                      onClick={() => void updateDraft(widget.id, { accentColor: color })}
                      style={{ backgroundColor: color }}
                      className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                        (draft?.accentColor ?? widget.accentColor) === color
                          ? "border-white scale-110"
                          : "border-transparent opacity-80"
                      }`}
                    />
                  ))}
                </div>
              </label>
            </div>
          )}
        </div>
      )}

      {/* Formula Scratchpad (Temporary calculations) */}
      <div className="border-t border-[#2A3752] pt-3">
        <div className="mb-2 flex items-center gap-1.5">
          <Calculator className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          <h3 className="font-mono-head text-xs font-semibold text-white">
            Formula Scratchpad
          </h3>
        </div>
        <input
          type="text"
          aria-label="Formula expression"
          value={formulaExpr}
          onChange={(e) => void updateFormulaScratchpad(e.target.value, formulaInputs)}
          placeholder="(revenue - target) / target * 100"
          className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 font-mono-head text-xs text-white focus:border-blue-400 focus:outline-none"
        />
        <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
          <label>
            <span className="text-[#64748B]">revenue</span>
            <input
              type="number"
              value={formulaInputs.revenue ?? 0}
              onChange={(e) =>
                void updateFormulaScratchpad(formulaExpr, {
                  ...formulaInputs,
                  revenue: Number(e.target.value),
                })
              }
              className="mt-0.5 w-full rounded border border-[#334155] bg-[#161F33] px-2 py-1 text-white tabular-nums"
            />
          </label>
          <label>
            <span className="text-[#64748B]">target</span>
            <input
              type="number"
              value={formulaInputs.target ?? 0}
              onChange={(e) =>
                void updateFormulaScratchpad(formulaExpr, {
                  ...formulaInputs,
                  target: Number(e.target.value),
                })
              }
              className="mt-0.5 w-full rounded border border-[#334155] bg-[#161F33] px-2 py-1 text-white tabular-nums"
            />
          </label>
        </div>
        {formulaEval && (
          <div
            className={`mt-2 rounded-md px-2.5 py-1.5 font-mono-head text-xs tabular-nums ${
              formulaEval.ok
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-red-500/15 text-red-300"
            }`}
          >
            {formulaEval.ok ? `= ${formulaEval.value}` : `Error: ${formulaEval.error}`}
          </div>
        )}
      </div>
    </aside>
  );
}
