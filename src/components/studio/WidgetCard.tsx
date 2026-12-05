import { ArrowLeftRight, Copy, GripVertical, Maximize2, Minimize2, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnimatedMetric } from "@/components/ui/AnimatedMetric";
import { BUNDLED_DATASETS } from "@/engine/workspace-adapter/seed-data";
import type { DashboardWidget, WorkspaceContext } from "@/types/continuity";

interface WidgetCardProps {
  widget: DashboardWidget;
  draft?: WorkspaceContext["drafts"][string];
  selected: boolean;
  filters: WorkspaceContext["navigation"]["filters"];
  readOnly: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onResizeWidth?: (nextW: number) => void;
  onNudgeColumn?: (deltaX: number) => void;
}

export function WidgetCard({
  widget,
  draft,
  selected,
  filters,
  readOnly,
  onSelect,
  onDuplicate,
  onDelete,
  onResizeWidth,
  onNudgeColumn,
}: WidgetCardProps) {
  const effectiveTitle = draft?.title ?? widget.title;
  const effectiveType = draft?.type ?? widget.type;
  const effectiveDataset = draft?.datasetId ?? widget.datasetId ?? "q4_sales";
  const effectiveMetric = draft?.metric ?? widget.metric ?? "revenue";
  const effectiveGroupBy = draft?.groupBy ?? widget.groupBy ?? "region";
  const effectiveNote = draft?.noteText ?? widget.noteText ?? "";
  const effectiveAccent = draft?.accentColor ?? widget.accentColor ?? "#3B82F6";
  const hasDraft = Boolean(draft && Object.keys(draft).length > 0);

  const salesFiltered = BUNDLED_DATASETS.q4_sales.filter((row) =>
    filters.region && filters.region !== "All" ? row.region === filters.region : true
  );

  const aggregatedSales = (() => {
    const map = new Map<string, number>();
    for (const row of salesFiltered) {
      const key = effectiveGroupBy === "month" ? row.month : row.region;
      const val =
        effectiveMetric === "target"
          ? row.target
          : effectiveMetric === "deals"
          ? row.deals
          : row.revenue;
      map.set(key, (map.get(key) ?? 0) + val);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  })();

  const totalValue = salesFiltered.reduce((sum, r) => {
    const val =
      effectiveMetric === "target"
        ? r.target
        : effectiveMetric === "deals"
        ? r.deals
        : r.revenue;
    return sum + val;
  }, 0);

  return (
    <motion.article
      layout
      transition={{ type: "spring", stiffness: 360, damping: 32, bounce: 0 }}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      role="button"
      aria-pressed={selected}
      style={{
        gridColumn: `span ${Math.min(12, Math.max(1, widget.w))} / span ${Math.min(
          12,
          Math.max(1, widget.w)
        )}`,
      }}
      className={`group relative flex flex-col rounded-xl border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
        selected
          ? "border-blue-400 bg-[#1C2740] shadow-[0_0_0_1px_rgba(59,130,246,0.45)]"
          : "border-[#2A3752] bg-[#161F33] hover:border-[#3B4C6E]"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
            <h3 className="truncate font-mono-head text-sm font-semibold text-white">
              {effectiveTitle}
            </h3>
            {hasDraft && (
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                Uncommitted draft
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
            col {widget.x + 1} · span {widget.w}×{widget.h}
            {effectiveType !== "note" ? ` · ${effectiveDataset}` : ""}
          </p>
        </div>

        {!readOnly && (
          <div
            className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            {onNudgeColumn && (
              <button
                type="button"
                aria-label={`Shift column for ${effectiveTitle}`}
                title="Cycle start column"
                onClick={() => onNudgeColumn(widget.x >= 4 ? -widget.x : 2)}
                className="rounded p-1 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {onResizeWidth && (
              <button
                type="button"
                aria-label={`Toggle span width for ${effectiveTitle}`}
                title={widget.w >= 8 ? "Shrink width" : "Expand width"}
                onClick={() => onResizeWidth(widget.w >= 8 ? 4 : Math.min(12, widget.w + 2))}
                className="rounded p-1 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
              >
                {widget.w >= 8 ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
            <button
              type="button"
              aria-label={`Duplicate ${effectiveTitle}`}
              onClick={onDuplicate}
              className="rounded p-1 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${effectiveTitle}`}
              onClick={onDelete}
              className="rounded p-1 text-[#94A3B8] hover:bg-red-500/20 hover:text-red-300 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {effectiveType === "kpi" && (
        <div className="flex flex-1 flex-col justify-center py-1">
          <AnimatedMetric
            value={totalValue}
            prefix={effectiveMetric === "deals" ? "" : "$"}
            accentColor={effectiveAccent}
            data={aggregatedSales.map((d) => ({ label: d.name, value: d.value }))}
            subtitle={
              filters.region && filters.region !== "All"
                ? `Filtered: ${filters.region}`
                : "All regions · Q4 bundled dataset"
            }
          />
        </div>
      )}

      {effectiveType === "bar_chart" && (
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={aggregatedSales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#24314A" />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderColor: "#334155",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#F8FAFC",
                }}
              />
              <Bar dataKey="value" fill={effectiveAccent} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {effectiveType === "line_chart" && (
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={aggregatedSales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#24314A" />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderColor: "#334155",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#F8FAFC",
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={effectiveAccent}
                strokeWidth={2.2}
                dot={{ r: 3.5, fill: effectiveAccent }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {effectiveType === "table" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#2A3752] text-[#94A3B8]">
                <th className="py-1.5 pr-3 font-medium">Category</th>
                <th className="py-1.5 pr-3 font-medium">Open</th>
                <th className="py-1.5 pr-3 font-medium">Resolved</th>
                <th className="py-1.5 font-medium">Avg Hrs</th>
              </tr>
            </thead>
            <tbody>
              {BUNDLED_DATASETS.support_tickets.map((row) => (
                <tr key={row.category} className="border-b border-[#1E293B] text-[#E2E8F0]">
                  <td className="py-1.5 pr-3">{row.category}</td>
                  <td className="py-1.5 pr-3">{row.openCount}</td>
                  <td className="py-1.5 pr-3">{row.resolvedCount}</td>
                  <td className="py-1.5 font-mono-head">{row.avgResolutionHours}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {effectiveType === "note" && (
        <p className="text-xs leading-relaxed text-[#CBD5E1] whitespace-pre-wrap">
          {effectiveNote}
        </p>
      )}
    </motion.article>
  );
}
