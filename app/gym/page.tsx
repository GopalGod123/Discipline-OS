"use client";

import { useMemo, useState } from "react";
import { Dumbbell, CheckCircle2, Zap } from "lucide-react";
import { GymDayView } from "@/components/GymDay";
import { useGymLog } from "@/hooks/useStore";
import { store } from "@/lib/store";
import gymData from "@/data/gym.json";
import type { GymDay } from "@/lib/types";

const gymDays = gymData as GymDay[];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getTodayGymIndex(): number {
  const today = new Date().getDay();
  const idx = gymDays.findIndex((g) => g.dayNumbers.includes(today));
  return idx >= 0 ? idx : 0;
}

export default function GymPage() {
  const [activeIdx, setActiveIdx] = useState(getTodayGymIndex);
  const activeDay = gymDays[activeIdx] ?? gymDays[0];
  const today = store.formatDate(new Date());

  const { gymLog, toggleExercise } = useGymLog(today, activeDay?.label ?? "REST");

  const progress = useMemo(() => {
    if (!activeDay) return { total: 0, done: 0, pct: 0 };
    const allExercises = activeDay.muscleGroups.flatMap((mg) => mg.exercises);
    const total = allExercises.length;
    const done = allExercises.filter((ex) => gymLog.completed[ex.name]).length;
    return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [activeDay, gymLog.completed]);

  if (!activeDay) {
    return (
      <div className="py-12 text-center text-sm text-zinc-500">
        Gym plan data is missing. Check <code className="text-zinc-400">data/gym.json</code>.
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-emerald-400/60">
          Gym Planner
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-3xl font-bold tracking-tight text-white">
          <Dumbbell size={26} className="text-emerald-400" />
          Push Pull Legs
        </h1>
      </header>

      {/* Day tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {gymDays.map((g, i) => {
          const isActive = i === activeIdx;
          const dayLabel = g.dayNumbers.map((d) => DAY_NAMES[d]).join(" / ");
          return (
            <button
              key={g.label}
              onClick={() => setActiveIdx(i)}
              className={`shrink-0 rounded-xl border px-4 py-2.5 text-center transition-all active:scale-95 ${
                isActive
                  ? "glass-card-raised border-emerald-400/20 text-emerald-400"
                  : "border-white/[0.04] bg-white/[0.02] text-zinc-500"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wide">{g.label}</p>
              <p className="mt-0.5 text-[10px] opacity-60">{dayLabel}</p>
            </button>
          );
        })}
      </div>

      {/* Progress */}
      <div className="glass-card-raised p-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-medium text-zinc-300">
            <CheckCircle2 size={16} className="text-emerald-400" />
            Workout Progress
          </span>
          <span className="flex items-center gap-1 text-sm font-bold text-emerald-400">
            <Zap size={12} />
            {progress.done}/{progress.total}
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
            style={{ width: `${progress.pct}%` }}
          />
        </div>
      </div>

      {/* Workout */}
      <section>
        <GymDayView
          day={activeDay}
          completedExercises={gymLog.completed}
          onToggleExercise={toggleExercise}
        />
      </section>
    </div>
  );
}
