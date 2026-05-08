"use client";

import {
  CheckCircle2,
  Droplets,
  Dumbbell,
  Scale,
  Frown,
  Meh,
  Smile,
} from "lucide-react";
import type { DayHistory } from "@/lib/types";

interface Props {
  history: DayHistory[];
}

const BLOAT_ICON: Record<string, typeof Smile> = {
  low: Smile,
  medium: Meh,
  high: Frown,
};

const BLOAT_COLOR: Record<string, string> = {
  low: "text-emerald-400",
  medium: "text-yellow-400",
  high: "text-red-400",
};

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function HistoryList({ history }: Props) {
  if (history.length === 0) {
    return (
      <div className="glass-card p-5 text-center">
        <p className="text-xs text-zinc-600">
          No history yet. Complete tasks to start tracking.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {history.map((day) => {
        const BloatIcon = day.bloating ? BLOAT_ICON[day.bloating] : null;
        const bloatColor = day.bloating ? BLOAT_COLOR[day.bloating] : "";

        return (
          <div
            key={day.date}
            className="rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-zinc-300">
                {formatShortDate(day.date)}
              </span>
              <div
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                  day.completionPct >= 80
                    ? "bg-emerald-400/10 text-emerald-400"
                    : day.completionPct >= 50
                      ? "bg-yellow-400/10 text-yellow-400"
                      : "bg-red-400/10 text-red-400"
                }`}
              >
                {day.completionPct}%
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
              <span className="flex items-center gap-1">
                <CheckCircle2 size={11} />
                {day.tasksCompleted}/{day.tasksTotal}
              </span>
              <span className="flex items-center gap-1">
                <Droplets size={11} className="text-cyan-400" />
                {day.waterGlasses}
              </span>
              {day.gymDay && (
                <span className="flex items-center gap-1">
                  <Dumbbell size={11} className="text-emerald-400" />
                  {day.gymDay}
                  {day.gymTotal != null && day.gymTotal > 0 && (
                    <span className="text-zinc-600">
                      ({day.gymCompleted}/{day.gymTotal})
                    </span>
                  )}
                </span>
              )}
              {day.weight != null && (
                <span className="flex items-center gap-1">
                  <Scale size={11} />
                  {day.weight} kg
                </span>
              )}
              {BloatIcon && (
                <span className={`flex items-center gap-1 ${bloatColor}`}>
                  <BloatIcon size={11} />
                  {day.bloating}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
