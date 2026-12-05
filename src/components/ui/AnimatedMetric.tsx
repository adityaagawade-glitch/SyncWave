import NumberFlow from "@number-flow/react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useId } from "react";

interface SparkPoint {
  label: string;
  value: number;
}

interface AnimatedMetricProps {
  value: number;
  prefix?: string;
  suffix?: string;
  data: SparkPoint[];
  accentColor?: string;
  subtitle?: string;
}

/**
 * Tactile KPI readout with NumberFlow animated digits and smooth SVG sparkline (adapted from dqnamo/lab AnimatedSparkline).
 */
export function AnimatedMetric({
  value,
  prefix = "",
  suffix = "",
  data,
  accentColor = "#3B82F6",
  subtitle,
}: AnimatedMetricProps) {
  const gradId = useId();
  const values = data.map((d) => d.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const range = max - min || 1;

  const width = 220;
  const height = 46;
  const padX = 4;
  const padY = 6;
  const coords = data.map((d, i) => ({
    x: padX + (i / Math.max(data.length - 1, 1)) * (width - padX * 2),
    y: padY + (height - padY * 2) - ((d.value - min) / range) * (height - padY * 2),
  }));

  const pathD = coords
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaD =
    coords.length > 0
      ? `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`
      : "";

  const first = values[0] ?? 0;
  const last = values[values.length - 1] ?? first;
  const deltaPct = first === 0 ? 0 : ((last - first) / first) * 100;
  const positive = deltaPct >= 0;

  return (
    <div className="flex flex-1 flex-col justify-between gap-2 pt-1">
      <div className="flex items-baseline justify-between gap-2">
        <div
          className="font-mono-head text-3xl font-bold tracking-tight tabular-nums"
          style={{ color: accentColor }}
        >
          <NumberFlow
            value={value}
            prefix={prefix}
            suffix={suffix}
            format={{ maximumFractionDigits: 0 }}
          />
        </div>
        {data.length >= 2 && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
              positive
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-red-500/15 text-red-300"
            }`}
          >
            {positive ? (
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            ) : (
              <ArrowDownLeft className="h-3 w-3" aria-hidden="true" />
            )}
            {Math.abs(deltaPct).toFixed(1)}%
          </span>
        )}
      </div>

      {coords.length >= 2 && (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-11 w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaD} fill={`url(#${gradId})`} />
          <path
            d={pathD}
            fill="none"
            stroke={accentColor}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={coords[coords.length - 1].x}
            cy={coords[coords.length - 1].y}
            r={3}
            fill={accentColor}
          />
        </svg>
      )}

      {subtitle && <p className="text-[11px] text-[#94A3B8]">{subtitle}</p>}
    </div>
  );
}
