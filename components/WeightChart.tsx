"use client";

import type { WeightEntry } from "@/lib/types";

interface Props {
  entries: WeightEntry[];
}

export function WeightChart({ entries }: Props) {
  if (entries.length === 0) {
    return (
      <div className="glass-card p-5 text-center">
        <p className="text-xs text-zinc-600">
          No weight entries yet. Log your weight in Settings.
        </p>
      </div>
    );
  }

  const weights = entries.map((e) => e.kg);
  const min = Math.min(...weights) - 1;
  const max = Math.max(...weights) + 1;
  const range = max - min || 1;

  const chartWidth = 320;
  const chartHeight = 120;
  const padding = 6;

  const points = entries.map((e, i) => {
    const x = padding + (i / Math.max(1, entries.length - 1)) * (chartWidth - 2 * padding);
    const y = chartHeight - padding - ((e.kg - min) / range) * (chartHeight - 2 * padding);
    return { x, y, ...e };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${chartHeight} L ${points[0].x} ${chartHeight} Z`;

  return (
    <div className="glass-card-raised p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">
          Weight Trend
        </h3>
        <span className="text-sm font-bold text-white">
          {entries[entries.length - 1].kg} kg
        </span>
      </div>
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="mt-3 w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#weightGrad)" />
        <path d={linePath} fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <circle key={p.date} cx={p.x} cy={p.y} r="3.5" fill="#34d399" stroke="#07070a" strokeWidth="2" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-[10px] text-zinc-600">
        <span>{entries[0].date.slice(5)}</span>
        <span>{entries[entries.length - 1].date.slice(5)}</span>
      </div>
    </div>
  );
}
