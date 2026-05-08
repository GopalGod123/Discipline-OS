"use client";

import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { CATEGORY_COLORS, type Category, type ScheduleBlock } from "@/lib/types";
import { formatTime12h } from "@/hooks/useNow";

interface Props {
  block: ScheduleBlock;
  status: "past" | "current" | "future";
  completed: boolean;
  onToggle: () => void;
}

export function TimelineBlock({ block, status, completed, onToggle }: Props) {
  const [expanded, setExpanded] = useState(false);
  const color = CATEGORY_COLORS[block.category as Category] ?? "#71717a";

  const isCurrent = status === "current";
  const isPast = status === "past";

  return (
    <div
      className={`relative flex gap-4 transition-all duration-300 ${
        isPast && completed ? "opacity-40" : ""
      }`}
    >
      {/* Time column */}
      <div className="flex w-[4.5rem] shrink-0 flex-col items-end pt-1">
        <span
          className={`text-[13px] font-semibold tabular-nums ${
            isCurrent ? "text-white" : isPast ? "text-zinc-600" : "text-zinc-400"
          }`}
        >
          {formatTime12h(block.time)}
        </span>
        {block.endTime && (
          <span className="mt-0.5 text-[10px] text-zinc-600">
            to {formatTime12h(block.endTime)}
          </span>
        )}
      </div>

      {/* Timeline spine */}
      <div className="relative flex flex-col items-center pt-1">
        <div
          className={`relative z-10 h-3.5 w-3.5 shrink-0 rounded-full border-[2.5px] transition-all duration-300 ${
            isCurrent ? "scale-[1.3]" : ""
          }`}
          style={{
            borderColor: color,
            backgroundColor: completed ? color : "transparent",
            boxShadow: isCurrent ? `0 0 16px ${color}40, 0 0 4px ${color}60` : undefined,
          }}
        />
        <div
          className={`w-px flex-1 ${
            isPast ? "bg-zinc-800/40" : "bg-zinc-800/60"
          }`}
        />
      </div>

      {/* Content card */}
      <div
        className={`mb-2.5 min-w-0 flex-1 rounded-xl border px-4 py-3 transition-all duration-300 ${
          isCurrent
            ? "glass-card-raised border-white/[0.1]"
            : "border-white/[0.04] bg-white/[0.02]"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ color, backgroundColor: `${color}12` }}
              >
                {block.category}
              </span>
              {isCurrent && (
                <span className="flex items-center gap-1 rounded-md bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  NOW
                </span>
              )}
            </div>
            <h3
              className={`mt-1.5 text-[15px] font-semibold leading-snug ${
                completed && isPast
                  ? "text-zinc-600 line-through"
                  : "text-white"
              }`}
            >
              {block.title}
            </h3>
          </div>

          {/* Checkbox */}
          <button
            onClick={onToggle}
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-[1.5px] transition-all duration-200 active:scale-90 ${
              completed
                ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-400"
                : "border-zinc-700/60 bg-white/[0.02] text-transparent hover:border-zinc-600"
            }`}
          >
            <Check size={14} strokeWidth={3} />
          </button>
        </div>

        {/* Notes toggle */}
        {block.notes && (
          <div className="mt-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-[11px] text-zinc-500 transition-colors hover:text-zinc-300"
            >
              {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              {expanded ? "Hide notes" : "Notes"}
            </button>
            {expanded && (
              <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-400">
                {block.notes}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
