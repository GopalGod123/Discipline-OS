"use client";

import { useMemo, type ReactNode } from "react";
import {
  Dumbbell,
  Calendar,
  TrendingUp,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  Trophy,
} from "lucide-react";
import { useGymStats } from "@/features/gym/hooks/useGymStats";
import type { SessionArchive } from "@/features/gym/store/workoutStore";

function fmtDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${m}m`;
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function GymStatsPanel() {
  const { month, setMonth, archives, summary, allTimeWorkouts, prs, cloudOk } = useGymStats();

  const exercisesByDay = useMemo(() => {
    return [...archives].sort((a, b) => b.date.localeCompare(a.date));
  }, [archives]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Dumbbell size={14} className="text-emerald-400" />
          <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">
            Gym Progress
          </span>
          {cloudOk === true && <Cloud size={12} className="text-emerald-400/70" aria-label="Cloud synced" />}
          {cloudOk === false && <CloudOff size={12} className="text-amber-400/70" aria-label="Offline" />}
        </div>
        <span className="text-[10px] text-zinc-600">{allTimeWorkouts} workouts saved</span>
      </div>

      {/* Month picker */}
      <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2">
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, -1))}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 active:bg-white/[0.05]"
          aria-label="Previous month"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Calendar size={14} className="text-emerald-400" />
          {monthLabel(month)}
        </div>
        <button
          type="button"
          onClick={() => setMonth(shiftMonth(month, 1))}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 active:bg-white/[0.05]"
          aria-label="Next month"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Month stats */}
      <div className="grid grid-cols-2 gap-2">
        <MiniStat icon={<Dumbbell size={13} />} label="Workouts" value={String(summary.workouts)} />
        <MiniStat icon={<TrendingUp size={13} />} label="Volume" value={`${Math.round(summary.totalVolume)} kg`} />
        <MiniStat icon={<Layers size={13} />} label="Sets" value={String(summary.totalSets)} />
        <MiniStat icon={<Clock size={13} />} label="Time" value={fmtDuration(summary.totalDuration)} />
      </div>

      {summary.workouts === 0 ? (
        <p className="rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-6 text-center text-sm text-zinc-500">
          No workouts this month yet. Finish a session on the Gym tab — it saves here automatically.
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
            {summary.uniqueExercises} exercises this month
          </p>
          {exercisesByDay.map((session) => (
            <SessionCard key={session.clientId} session={session} />
          ))}
        </div>
      )}

      {prs.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Trophy size={13} className="text-amber-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
              Personal records
            </span>
          </div>
          <div className="space-y-1.5">
            {prs.slice(0, 5).map((pr) => (
              <div
                key={pr.exerciseId}
                className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2"
              >
                <span className="truncate text-[13px] text-zinc-300">{pr.exerciseName}</span>
                <span className="shrink-0 text-xs font-bold text-amber-400">
                  {pr.bestWeight} kg × {pr.bestReps}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <div className="flex items-center gap-1.5 text-zinc-500">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <p className="mt-1 text-lg font-bold text-white">{value}</p>
    </div>
  );
}

function SessionCard({ session }: { session: SessionArchive }) {
  const dateStr = new Date(session.date + "T12:00:00").toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const doneExercises = session.exercises.filter((e) => e.completedSets > 0);

  return (
    <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-white">
            {session.dayLabel} · {dateStr}
          </p>
          <p className="text-[11px] text-zinc-500">
            {fmtDuration(session.durationSeconds)} · {Math.round(session.totalVolume)} kg · {session.completedSets} sets
          </p>
        </div>
      </div>
      <ul className="mt-2 space-y-1 border-t border-white/[0.04] pt-2">
        {doneExercises.map((ex) => (
          <li key={ex.exerciseId} className="flex items-center justify-between text-[12px]">
            <span className="text-zinc-400">{ex.name}</span>
            <span className="text-zinc-600">
              {ex.completedSets}/{ex.totalSets}
              {ex.bestWeight > 0 ? ` · ${ex.bestWeight}kg` : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
