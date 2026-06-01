"use client";

import { Trophy, Clock, Dumbbell, Flame, Layers, X, Cloud, CloudOff } from "lucide-react";
import type { WorkoutSession } from "../types";
import { computeTotals } from "../totals";

interface Props {
  session: WorkoutSession;
  newPRs: string[];
  cloudSaved?: boolean;
  onClose: () => void;
}

function fmtDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }
  return `${m}m ${sec}s`;
}

export function WorkoutSummary({ session, newPRs, cloudSaved, onClose }: Props) {
  const totals = computeTotals(session);
  const prNames = session.exercises
    .filter((ex) => newPRs.includes(ex.exerciseId))
    .map((ex) => ex.name);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0f0f14] shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="relative bg-gradient-to-b from-emerald-500/15 to-transparent p-6 text-center">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-zinc-400 active:scale-90"
          >
            <X size={16} />
          </button>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/15">
            <Trophy size={30} className="text-emerald-400" />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-white">Workout Complete</h2>
          <p className="text-sm text-zinc-500">
            {session.dayLabel} day · great work
          </p>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-zinc-500">
            {cloudSaved ? (
              <>
                <Cloud size={12} className="text-emerald-400" />
                Saved to database · view in Stats
              </>
            ) : (
              <>
                <CloudOff size={12} className="text-amber-400" />
                Saved on this phone · cloud sync when online
              </>
            )}
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 px-6">
          <Stat icon={<Clock size={16} className="text-blue-400" />} label="Duration" value={fmtDuration(totals.durationSeconds)} />
          <Stat icon={<Layers size={16} className="text-emerald-400" />} label="Sets" value={`${totals.completedSets}`} />
          <Stat icon={<Dumbbell size={16} className="text-purple-400" />} label="Volume" value={`${Math.round(totals.totalVolume)} kg`} />
          <Stat icon={<Flame size={16} className="text-orange-400" />} label="Calories" value={`~${totals.caloriesEstimate}`} />
        </div>

        {/* PRs */}
        {prNames.length > 0 && (
          <div className="mx-6 mt-4 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
            <div className="flex items-center gap-2 text-amber-400">
              <Trophy size={14} />
              <span className="text-[11px] font-bold uppercase tracking-widest">
                {prNames.length} New Personal Record{prNames.length > 1 ? "s" : ""}
              </span>
            </div>
            <ul className="mt-2 space-y-1">
              {prNames.map((n) => (
                <li key={n} className="text-[13px] font-medium text-amber-100/90">{n}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="p-6">
          <button
            onClick={onClose}
            className="w-full rounded-2xl bg-emerald-400/15 py-3.5 text-sm font-bold text-emerald-400 active:scale-[0.98]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3">
      <div className="flex items-center gap-1.5 text-zinc-500">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <p className="mt-1 text-xl font-bold text-white">{value}</p>
    </div>
  );
}
