"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber, monthLabel } from "@/lib/format";

export const CHART_COLORS = {
  brand: "#0f766e",
  coral: "#f97316",
  amber: "#f59e0b",
  sky: "#0284c7",
  violet: "#7c3aed",
  emerald: "#10b981",
  rose: "#e11d48",
  slate: "#94a3b8",
  teal: "#14b8a6",
  indigo: "#6366f1",
};

const AXIS_PROPS = {
  tick: { fill: "rgba(31,41,51,0.55)", fontSize: 11, fontWeight: 600 },
  axisLine: false,
  tickLine: false,
};

function ChartTooltip({ active, payload, label, labelFormatter, valueFormatter }) {
  if (!active || !payload || payload.length === 0) return null;
  const hasLabel = label !== undefined && label !== null && label !== "";
  const heading = hasLabel ? (labelFormatter ? labelFormatter(label) : label) : payload[0]?.name;
  return (
    <div className="rounded-xl border border-base-300 bg-base-100 px-3.5 py-2.5 text-xs shadow-xl">
      {heading && <p className="mb-1.5 font-extrabold text-base-content">{heading}</p>}
      <div className="space-y-1">
        {payload.map((item, index) => (
          <div key={`${item.dataKey || item.name || index}`} className="flex items-center justify-between gap-5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-base-content/65">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: item.color || item.payload?.fill || CHART_COLORS.brand }}
              />
              {item.name}
            </span>
            <span className="font-extrabold text-base-content">
              {valueFormatter ? valueFormatter(item.value, item.dataKey || item.name) : formatNumber(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Smooth area chart for monthly trends.
 * `series`: [{ key, label, color }]
 * `valueFormatter(value, mode)` receives mode "axis" | "tooltip" so axes can stay compact.
 */
export function TrendAreaChart({
  data = [],
  xKey = "month",
  series = [],
  height = 280,
  valueFormatter = formatNumber,
  labelFormatter = monthLabel,
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 14, left: 0, bottom: 0 }}>
          <defs>
            {series.map((item) => (
              <linearGradient key={item.key} id={`area-${uid}-${item.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="4%" stopColor={item.color} stopOpacity={0.34} />
                <stop offset="96%" stopColor={item.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(31,41,51,0.08)" />
          <XAxis dataKey={xKey} tickFormatter={labelFormatter} {...AXIS_PROPS} dy={6} />
          <YAxis tickFormatter={(value) => valueFormatter(value, "axis")} {...AXIS_PROPS} width={62} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: "rgba(15,118,110,0.25)", strokeWidth: 1.5 }}
            content={<ChartTooltip labelFormatter={labelFormatter} valueFormatter={(value) => valueFormatter(value, "tooltip")} />}
          />
          {series.map((item) => (
            <Area
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color}
              strokeWidth={2.5}
              fill={`url(#area-${uid}-${item.key})`}
              dot={{ r: 3, strokeWidth: 2, stroke: item.color, fill: "#fff" }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Vertical bar chart for one or more series; set `stacked` to stack them. */
export function GroupedBarChart({
  data = [],
  xKey = "month",
  series = [],
  height = 260,
  valueFormatter = formatNumber,
  labelFormatter = monthLabel,
  stacked = false,
}) {
  const single = series.length === 1;
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 14, left: 0, bottom: 0 }} barGap={stacked ? 0 : 4}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(31,41,51,0.08)" />
          <XAxis dataKey={xKey} tickFormatter={labelFormatter} {...AXIS_PROPS} dy={6} />
          <YAxis tickFormatter={(value) => valueFormatter(value, "axis")} {...AXIS_PROPS} width={62} allowDecimals={false} />
          <Tooltip
            cursor={{ fill: "rgba(15,118,110,0.06)" }}
            content={<ChartTooltip labelFormatter={labelFormatter} valueFormatter={(value) => valueFormatter(value, "tooltip")} />}
          />
          {series.map((item) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.label}
              fill={item.color}
              radius={stacked && item !== series[series.length - 1] ? [0, 0, 0, 0] : [6, 6, 0, 0]}
              maxBarSize={single ? 38 : 26}
              stackId={stacked ? "stack" : undefined}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Donut chart with a legend list beside it. `data`: [{ name, value, color }] */
export function DonutChart({ data = [], height = 200, centerLabel = "Total", centerValue, valueFormatter = formatNumber }) {
  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);
  const visible = data.filter((item) => Number(item.value || 0) > 0);

  if (total <= 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-base-200/35 px-4 py-10 text-center" style={{ minHeight: height }}>
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border-[7px] border-base-300 text-base-content/30">
          <span className="text-lg font-extrabold">0</span>
        </span>
        <p className="mt-3 text-sm font-bold text-base-content/60">Nothing to chart yet</p>
        <p className="mt-0.5 text-xs text-base-content/45">Activity will appear here as it happens.</p>
      </div>
    );
  }

  return (
    <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
      <div className="relative mx-auto h-[200px] w-full max-w-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<ChartTooltip valueFormatter={(value) => valueFormatter(value)} />} />
            <Pie data={visible} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3} strokeWidth={0}>
              {visible.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold tracking-tight text-base-content">{centerValue ?? valueFormatter(total)}</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">{centerLabel}</span>
        </div>
      </div>
      <ul className="grid gap-2">
        {data.map((entry) => (
          <li key={entry.name} className="flex items-center justify-between gap-3 rounded-xl bg-base-200/40 px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-2 font-bold text-base-content/70">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: entry.color }} />
              {entry.name}
            </span>
            <span className="font-extrabold text-base-content">{formatNumber(entry.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Re-export so pages don't need to import format helpers twice. */
export { monthLabel };
