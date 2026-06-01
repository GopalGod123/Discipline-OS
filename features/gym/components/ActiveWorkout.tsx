"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, Flag, X, Cloud, CloudOff, RefreshCw } from "lucide-react";
import type { ExerciseSession, SetLog, WorkoutSession } from "../types";
import { ExerciseCard } from "./ExerciseCard";
import { TutorialModal } from "./TutorialModal";
import { useRestTimer } from "../timer/RestTimerProvider";
import { computeTotals, exerciseProgress } from "../totals";
import { primeAudio } from "../feedback";

type SyncStatus = "idle" | "syncing" | "synced" | "error" | "offline";

interface Props {
  session: WorkoutSession;
  syncStatus: SyncStatus;
  onUpdateSet: (exIdx: number, setIdx: number, patch: Partial<SetLog>) => void;
  onAddSet: (exIdx: number, type?: SetLog["setType"]) => void;
  onRemoveSet: (exIdx: number, setIdx: number) => void;
  onNotes: (exIdx: number, notes: string) => void;
  onSetActiveExercise: (idx: number) => void;
  onPause: () => void;
  onResume: () => void;
  onFinish: () => void;
  onDiscard: () => void;
}

function fmtClock(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function ActiveWorkout({
  session,
  syncStatus,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onNotes,
  onSetActiveExercise,
  onPause,
  onResume,
  onFinish,
  onDiscard,
}: Props) {
  const rest = useRestTimer();
  const [tutorial, setTutorial] = useState<ExerciseSession | null>(null);
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [clock, setClock] = useState(0);

  const paused = !!session.pausedAt;

  // Live duration clock
  useEffect(() => {
    const update = () => setClock(computeTotals(session).durationSeconds);
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [session]);

  const totals = useMemo(() => computeTotals(session), [session]);
  const totalSets = totals.totalSets;
  const doneSets = totals.completedSets;
  const overallPct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;

  const handleSetCompleted = (exIdx: number, restSeconds: number) => {
    primeAudio();
    rest.start(restSeconds, `${session.exercises[exIdx].name} rest`);

    // Auto-collapse + advance when an exercise finishes
    const ex = session.exercises[exIdx];
    const prog = exerciseProgress(ex);
    if (prog.complete) {
      setCollapsed((c) => ({ ...c, [exIdx]: true }));
      const nextIdx = session.exercises.findIndex(
        (e, i) => i > exIdx && !exerciseProgress(e).complete,
      );
      if (nextIdx >= 0) {
        onSetActiveExercise(nextIdx);
        setCollapsed((c) => ({ ...c, [nextIdx]: false }));
      }
    }
  };

  return (
    <div className="space-y-4 pb-40">
      {/* Sticky header */}
      <div className="sticky top-0 z-40 -mx-4 border-b border-white/[0.06] bg-[#07070a]/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-400/70">
                {session.dayLabel} · Active
              </p>
              <SyncBadge status={syncStatus} />
            </div>
            <p className="font-mono text-2xl font-bold tabular-nums text-white">{fmtClock(clock)}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={paused ? onResume : onPause}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-zinc-200 active:scale-90"
              aria-label={paused ? "Resume" : "Pause"}
            >
              {paused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button
              onClick={() => setConfirmEnd(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-400/15 px-4 py-2.5 text-sm font-bold text-emerald-400 active:scale-95"
            >
              <Flag size={15} /> Finish
            </button>
          </div>
        </div>

        {/* Overall progress */}
        <div className="mt-2.5 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <span className="text-[11px] font-semibold tabular-nums text-zinc-400">
            {doneSets}/{totalSets} sets
          </span>
        </div>
      </div>

      {paused && (
        <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-2.5 text-center text-xs font-medium text-amber-400">
          Workout paused — timer stopped
        </div>
      )}

      {/* Exercises */}
      <div className="space-y-3">
        {session.exercises.map((ex, i) => (
          <ExerciseCard
            key={ex.exerciseId}
            exercise={ex}
            index={i}
            isActive={i === session.activeExerciseIndex}
            collapsed={collapsed[i] ?? false}
            onToggleCollapse={() => setCollapsed((c) => ({ ...c, [i]: !(c[i] ?? false) }))}
            onOpenTutorial={() => setTutorial(ex)}
            onUpdateSet={(setIdx, patch) => onUpdateSet(i, setIdx, patch)}
            onAddSet={(type) => onAddSet(i, type)}
            onRemoveSet={(setIdx) => onRemoveSet(i, setIdx)}
            onSetCompleted={(restSeconds) => handleSetCompleted(i, restSeconds)}
            onNotes={(notes) => onNotes(i, notes)}
          />
        ))}
      </div>

      <TutorialModal exercise={tutorial} onClose={() => setTutorial(null)} />

      {/* End confirmation */}
      {confirmEnd && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#0f0f14] p-6 animate-fade-in">
            <h3 className="text-lg font-bold text-white">Finish workout?</h3>
            <p className="mt-1 text-sm text-zinc-500">
              {doneSets} of {totalSets} sets completed. Your session will be saved.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                onClick={() => {
                  setConfirmEnd(false);
                  rest.skip();
                  onFinish();
                }}
                className="w-full rounded-2xl bg-emerald-400/15 py-3 text-sm font-bold text-emerald-400 active:scale-[0.98]"
              >
                Finish & Save
              </button>
              <button
                onClick={() => setConfirmEnd(false)}
                className="w-full rounded-2xl bg-white/[0.04] py-3 text-sm font-semibold text-zinc-300 active:scale-[0.98]"
              >
                Keep Training
              </button>
              <button
                onClick={() => {
                  setConfirmEnd(false);
                  rest.skip();
                  onDiscard();
                }}
                className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-red-400/80"
              >
                <X size={13} /> Discard workout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SyncBadge({ status }: { status: SyncStatus }) {
  if (status === "syncing")
    return <RefreshCw size={11} className="animate-spin text-zinc-500" aria-label="Syncing" />;
  if (status === "synced")
    return <Cloud size={11} className="text-emerald-400/70" aria-label="Synced" />;
  if (status === "offline" || status === "error")
    return <CloudOff size={11} className="text-amber-400/70" aria-label="Offline" />;
  return null;
}
