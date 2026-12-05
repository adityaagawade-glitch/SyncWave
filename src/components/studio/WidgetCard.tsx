import { ArrowDown, ArrowLeftRight, ArrowUp, Copy, GripVertical, Maximize2, Minimize2, Trash2 } from "lucide-react";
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
  onMoveUp?: () => void;
  onMoveDown?: () => void;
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
  onMoveUp,
  onMoveDown,
  onResizeWidth,
  onNudgeColumn,
}: WidgetCardProps) {
  const effectiveTitle = draft?.title ?? widget.title;
  const effectiveType = draft?.type ?? widget.type;
  const effectiveDataset = draft?.datasetId ?? widget.datasetId ?? "q4_sales";
  const effectiveMetric = draft?.metric ?? widget.metric ?? "revenue";
  const effectiveGroupBy = draft?.groupBy ?? widget.groupBy ?? "region";
  const effectiveNote = draft?.noteText ?? widget.noteText ?? "";
  const effectiveAccent = draft?.accentColor ?? widget.accentColor ?? "#F5F7FA";
  const hasDraft = Boolean(draft && Object.keys(draft).length > 0);

  const salesFiltered = BUNDLED_DATASETS.q4_sales.filter((row) => {
    const matchRegion =
      filters.region && filters.region !== "All" ? row.region === filters.region : true;
    const matchRange =
      filters.dateRange === "Oct–Nov"
        ? row.month === "Oct" || row.month === "Nov"
        : filters.dateRange === "Dec Only"
        ? row.month === "Dec"
        : true;
    return matchRegion && matchRange;
  });

  const segmentMultiplier =
    filters.segment === "Enterprise"
      ? 0.52
      : filters.segment === "Mid-Market"
      ? 0.31
      : filters.segment === "SMB"
      ? 0.17
      : 1;

  const aggregatedSales = (() => {
    if (effectiveDataset === "payment_status") {
      return BUNDLED_DATASETS.payment_status.map((row) => ({
        name: row.status,
        value: Math.round((effectiveMetric === "deals" ? row.count : row.amount) * segmentMultiplier),
      }));
    }
    if (effectiveDataset === "support_tickets") {
      return BUNDLED_DATASETS.support_tickets.map((row) => ({
        name: row.category,
        value: Math.round((effectiveMetric === "deals" ? row.resolvedCount : row.openCount) * segmentMultiplier),
      }));
    }
    const map = new Map<string, number>();
    for (const row of salesFiltered) {
      const key = effectiveGroupBy === "month" ? row.month : row.region;
      const val =
        effectiveMetric === "target"
          ? row.target
          : effectiveMetric === "deals"
          ? row.deals
          : row.revenue;
      map.set(key, (map.get(key) ?? 0) + Math.round(val * segmentMultiplier));
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  })();

  const totalValue = aggregatedSales.reduce((sum, r) => sum + r.value, 0);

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
      className={`group relative flex flex-col rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C65A35] ${
        selected
          ? "liquid-glass border-[#C65A35]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_16px_36px_-14px_rgba(255,107,74,0.22)]"
          : "liquid-glass-surface hover:border-white/[0.16]"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {!readOnly && (
              <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#676973]" aria-hidden="true" />
            )}
            <h3 className="truncate font-mono-head text-sm font-semibold text-[#F5F7FA]">
              {effectiveTitle}
            </h3>
            {hasDraft && (
              <span className="rounded bg-[#E59A2B]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#F5C065]">
                Draft
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-[#676973] opacity-0 transition-opacity group-hover:opacity-100 tabular-nums">
            col {widget.x + 1} · span {widget.w}×{widget.h}
          </p>
        </div>

        {!readOnly && (
          <div
            className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            {onMoveUp && (
              <button
                type="button"
                aria-label={`Move ${effectiveTitle} earlier`}
                title="Move earlier"
                onClick={onMoveUp}
                className="rounded p-1 text-[#BFC6D1] hover:bg-[#20222A] hover:text-[#F5F7FA] cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {onMoveDown && (
              <button
                type="button"
                aria-label={`Move ${effectiveTitle} later`}
                title="Move later"
                onClick={onMoveDown}
                className="rounded p-1 text-[#BFC6D1] hover:bg-[#20222A] hover:text-[#F5F7FA] cursor-pointer"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {onNudgeColumn && (
              <button
                type="button"
                aria-label={`Shift column for ${effectiveTitle}`}
                title="Cycle start column"
                onClick={() => onNudgeColumn(widget.x >= 4 ? -widget.x : 2)}
                className="rounded p-1 text-[#BFC6D1] hover:bg-[#20222A] hover:text-[#F5F7FA] cursor-pointer"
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
                className="rounded p-1 text-[#BFC6D1] hover:bg-[#20222A] hover:text-[#F5F7FA] cursor-pointer"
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
              className="rounded p-1 text-[#BFC6D1] hover:bg-[#20222A] hover:text-[#F5F7FA] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${effectiveTitle}`}
              onClick={onDelete}
              className="rounded p-1 text-[#BFC6D1] hover:bg-[#E5484D]/20 hover:text-[#F58A8E] cursor-pointer"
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
              <CartesianGrid vertical={false} stroke="#20222A" />
              <XAxis dataKey="name" stroke="#BFC6D1" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#BFC6D1" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{
                  backgroundColor: "#090A0C",
                  borderColor: "rgba(191,198,209,0.18)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#F5F7FA",
                }}
              />
              <Bar dataKey="value" fill={effectiveAccent} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {effectiveType === "line_chart" && (
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={aggregatedSales}>
              <CartesianGrid vertical={false} stroke="#20222A" />
              <XAxis dataKey="name" stroke="#BFC6D1" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#BFC6D1" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#090A0C",
                  borderColor: "rgba(191,198,209,0.18)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#F5F7FA",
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
          {effectiveDataset === "payment_status" ? (
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[rgba(191,198,209,0.18)] text-[#BFC6D1]">
                  <th className="py-1.5 pr-3 font-medium">Status</th>
                  <th className="py-1.5 pr-3 font-medium">Count</th>
                  <th className="py-1.5 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {BUNDLED_DATASETS.payment_status.map((row) => (
                  <tr key={row.status} className="border-b border-[#1E2028] text-[#F5F7FA]">
                    <td className="py-1.5 pr-3">{row.status}</td>
                    <td className="py-1.5 pr-3">{Math.round(row.count * segmentMultiplier)}</td>
                    <td className="py-1.5 font-code">${Math.round(row.amount * segmentMultiplier).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : effectiveDataset === "q4_sales" ? (
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[rgba(191,198,209,0.18)] text-[#BFC6D1]">
                  <th className="py-1.5 pr-3 font-medium">Region</th>
                  <th className="py-1.5 pr-3 font-medium">Month</th>
                  <th className="py-1.5 pr-3 font-medium">Revenue</th>
                  <th className="py-1.5 font-medium">Deals</th>
                </tr>
              </thead>
              <tbody>
                {salesFiltered.slice(0, 6).map((row) => (
                  <tr key={`${row.region}-${row.month}`} className="border-b border-[#1E2028] text-[#F5F7FA]">
                    <td className="py-1.5 pr-3">{row.region}</td>
                    <td className="py-1.5 pr-3">{row.month}</td>
                    <td className="py-1.5 pr-3 font-code">${Math.round(row.revenue * segmentMultiplier).toLocaleString()}</td>
                    <td className="py-1.5">{Math.round(row.deals * segmentMultiplier)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[rgba(191,198,209,0.18)] text-[#BFC6D1]">
                  <th className="py-1.5 pr-3 font-medium">Category</th>
                  <th className="py-1.5 pr-3 font-medium">Open</th>
                  <th className="py-1.5 pr-3 font-medium">Resolved</th>
                  <th className="py-1.5 font-medium">Avg Hrs</th>
                </tr>
              </thead>
              <tbody>
                {BUNDLED_DATASETS.support_tickets.map((row) => (
                  <tr key={row.category} className="border-b border-[#1E2028] text-[#F5F7FA]">
                    <td className="py-1.5 pr-3">{row.category}</td>
                    <td className="py-1.5 pr-3">{row.openCount}</td>
                    <td className="py-1.5 pr-3">{row.resolvedCount}</td>
                    <td className="py-1.5 font-code">{row.avgResolutionHours}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {effectiveType === "note" && (
        <p className="text-xs leading-relaxed text-[#BFC6D1] whitespace-pre-wrap">
          {effectiveNote}
        </p>
      )}
    </motion.article>
  );
}
