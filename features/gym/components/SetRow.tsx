"use client";

import { Check, Flame, ArrowDownWideNarrow, X } from "lucide-react";
import type { SetLog, SetType } from "../types";

interface Props {
  set: SetLog;
  prevText?: string;
  canRemove: boolean;
  onChange: (patch: Partial<SetLog>) => void;
  onToggleComplete: () => void;
  onCycleType: () => void;
  onRemove: () => void;
}

const TYPE_META: Record<SetType, { label: string; color: string }> = {
  warmup: { label: "W", color: "text-amber-400" },
  normal: { label: "", color: "text-zinc-300" },
  dropset: { label: "D", color: "text-purple-400" },
  failure: { label: "F", color: "text-red-400" },
};

export function SetRow({
  set,
  prevText,
  canRemove,
  onChange,
  onToggleComplete,
  onCycleType,
  onRemove,
}: Props) {
  const meta = TYPE_META[set.setType];

  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors ${
        set.completed ? "bg-emerald-400/[0.08]" : "bg-white/[0.02]"
      }`}
    >
      {/* Set number / type */}
      <button
        onClick={onCycleType}
        className={`flex h-9 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-[13px] font-bold ${meta.color}`}
        aria-label="Change set type"
      >
        {set.setType === "normal" ? set.setNumber : meta.label}
      </button>

      {/* Previous performance */}
      <span className="min-w-0 flex-1 truncate text-center text-[11px] text-zinc-600">
        {prevText ?? "—"}
      </span>

      {/* Weight */}
      <input
        type="number"
        inputMode="decimal"
        placeholder="0"
        value={set.weight || ""}
        onChange={(e) => onChange({ weight: parseFloat(e.target.value) || 0 })}
        className="h-9 w-[58px] shrink-0 rounded-lg border border-white/[0.06] bg-white/[0.03] text-center text-sm font-semibold text-white outline-none focus:border-emerald-400/40"
      />

      {/* Reps */}
      <input
        type="number"
        inputMode="numeric"
        placeholder={set.targetReps ?? "0"}
        value={set.reps || ""}
        onChange={(e) => onChange({ reps: parseInt(e.target.value) || 0 })}
        className="h-9 w-[58px] shrink-0 rounded-lg border border-white/[0.06] bg-white/[0.03] text-center text-sm font-semibold text-white outline-none focus:border-emerald-400/40"
      />

      {/* Complete */}
      <button
        onClick={onToggleComplete}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-[1.5px] transition-all active:scale-90 ${
          set.completed
            ? "border-emerald-400/50 bg-emerald-400/20 text-emerald-400"
            : "border-zinc-700/60 bg-white/[0.02] text-zinc-600"
        }`}
        aria-label="Complete set"
      >
        <Check size={16} strokeWidth={3} />
      </button>

      {/* Remove / type hint */}
      <div className="flex w-6 shrink-0 items-center justify-center">
        {canRemove && !set.completed ? (
          <button
            onClick={onRemove}
            className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-600 active:scale-90 active:text-red-400"
            aria-label="Remove set"
          >
            <X size={14} />
          </button>
        ) : set.setType === "dropset" ? (
          <ArrowDownWideNarrow size={12} className="text-purple-400/60" />
        ) : set.setType === "warmup" ? (
          <Flame size={12} className="text-amber-400/60" />
        ) : null}
      </div>
    </div>
  );
}
