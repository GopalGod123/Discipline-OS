"use client";

import { useState } from "react";
import { Dumbbell, Play, ChevronRight, History } from "lucide-react";
import { CATALOG, DAY_NAMES, getTodayCatalogIndex } from "../catalog";
import { loadHistory } from "../store/workoutStore";
import type { CatalogDay } from "../types";

interface Props {
  onStart: (day: CatalogDay) => void;
}

function fmtDuration(s: number): string {
  const m = Math.floor(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
}

export function StartWorkout({ onStart }: Props) {
  const [selected, setSelected] = useState(getTodayCatalogIndex);
  const day = CATALOG[selected];
  const history = typeof window !== "undefined" ? loadHistory().slice(0, 5) : [];

  return (
    <div className="space-y-5 pb-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-emerald-400/60">
          Workout
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-3xl font-bold tracking-tight text-white">
          <Dumbbell size={26} className="text-emerald-400" />
          Start Training
        </h1>
      </header>

      {/* Day selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATALOG.map((d, i) => {
          const isActive = i === selected;
          return (
            <button
              key={d.label}
              onClick={() => setSelected(i)}
              className={`shrink-0 rounded-xl border px-4 py-2.5 text-center transition-all active:scale-95 ${
                isActive
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                  : "border-white/[0.05] bg-white/[0.02] text-zinc-500"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wide">{d.label}</p>
              <p className="mt-0.5 text-[10px] opacity-60">
                {d.dayNumbers.map((n) => DAY_NAMES[n]).join(" / ")}
              </p>
            </button>
          );
        })}
      </div>

      {/* Preview */}
      <div className="rounded-2xl border border-white/[0.05] bg-white/[0.02] p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">{day.label} Day</h2>
          <span className="text-xs text-zinc-500">{day.exercises.length} exercises</span>
        </div>
        <div className="mt-3 space-y-1.5">
          {day.exercises.map((ex) => (
            <div key={ex.exerciseId} className="flex items-center justify-between text-[13px]">
              <span className="text-zinc-300">{ex.name}</span>
              <span className="text-zinc-600">{ex.defaultSets} × {ex.targetReps}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Start button */}
      <button
        onClick={() => onStart(day)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400/15 py-4 text-base font-bold text-emerald-400 ring-1 ring-emerald-400/25 transition-all active:scale-[0.98]"
      >
        <Play size={18} fill="currentColor" />
        Start {day.label} Workout
      </button>

      {/* Recent history */}
      {history.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <History size={14} className="text-zinc-500" />
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">
              Recent Workouts
            </span>
          </div>
          {history.map((h) => (
            <div
              key={h.clientId}
              className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-white">{h.dayLabel} Day</p>
                <p className="text-[11px] text-zinc-500">
                  {new Date(h.startedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  {" · "}
                  {fmtDuration(h.durationSeconds)} · {Math.round(h.totalVolume)} kg
                </p>
              </div>
              <ChevronRight size={16} className="text-zinc-600" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
