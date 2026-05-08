"use client";

import { Droplets, Minus, Plus } from "lucide-react";

interface Props {
  glasses: number;
  target: number;
  onChange: (glasses: number) => void;
}

export function HydrationTracker({ glasses, target, onChange }: Props) {
  const pct = Math.min(100, Math.round((glasses / target) * 100));

  return (
    <div className="glass-card-raised p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/15">
            <Droplets size={16} className="text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Hydration</h3>
            <p className="text-[10px] text-zinc-500">{glasses} / {target} glasses</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onChange(Math.max(0, glasses - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-zinc-400 transition-all active:scale-90 hover:bg-white/[0.06]"
          >
            <Minus size={14} />
          </button>
          <button
            onClick={() => onChange(Math.min(target + 5, glasses + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10 text-cyan-400 transition-all active:scale-90 hover:bg-cyan-400/20"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-400 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Glass dots */}
      <div className="mt-3 flex gap-1.5">
        {Array.from({ length: target }, (_, i) => (
          <div
            key={i}
            className={`h-4 flex-1 rounded-md transition-all duration-200 ${
              i < glasses
                ? "bg-cyan-400/70 shadow-sm shadow-cyan-400/20"
                : "bg-white/[0.04]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
