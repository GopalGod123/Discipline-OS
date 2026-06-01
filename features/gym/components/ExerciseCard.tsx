"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Info,
  Plus,
  Flame,
  ArrowDownWideNarrow,
} from "lucide-react";
import type { ExerciseSession, SetLog } from "../types";
import { SetRow } from "./SetRow";
import { exerciseProgress } from "../totals";
import { tickFeedback } from "../feedback";

interface Props {
  exercise: ExerciseSession;
  index: number;
  isActive: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenTutorial: () => void;
  onUpdateSet: (setIdx: number, patch: Partial<SetLog>) => void;
  onAddSet: (type?: SetLog["setType"]) => void;
  onRemoveSet: (setIdx: number) => void;
  onSetCompleted: (restSeconds: number) => void;
  onNotes: (notes: string) => void;
}

const TYPE_ORDER: SetLog["setType"][] = ["normal", "warmup", "dropset", "failure"];

export function ExerciseCard({
  exercise,
  index,
  isActive,
  collapsed,
  onToggleCollapse,
  onOpenTutorial,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onSetCompleted,
  onNotes,
}: Props) {
  const [showNotes, setShowNotes] = useState(false);
  const { done, total, complete } = exerciseProgress(exercise);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const handleToggleComplete = (setIdx: number) => {
    const set = exercise.sets[setIdx];
    const willComplete = !set.completed;
    onUpdateSet(setIdx, {
      completed: willComplete,
      completedAt: willComplete ? new Date().toISOString() : undefined,
      // default reps to target if user left it empty
      reps: willComplete && set.reps === 0 ? guessReps(set.targetReps) : set.reps,
    });
    if (willComplete) {
      tickFeedback();
      if (set.setType !== "warmup") {
        onSetCompleted(set.restSeconds ?? exercise.defaultRestSeconds);
      }
    }
  };

  const cycleType = (setIdx: number) => {
    const cur = exercise.sets[setIdx].setType;
    const next = TYPE_ORDER[(TYPE_ORDER.indexOf(cur) + 1) % TYPE_ORDER.length];
    onUpdateSet(setIdx, { setType: next });
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
        complete
          ? "border-emerald-400/20 bg-emerald-400/[0.04]"
          : isActive
            ? "border-emerald-400/30 bg-white/[0.04] shadow-lg shadow-emerald-500/5"
            : "border-white/[0.05] bg-white/[0.02]"
      }`}
    >
      {/* Header — no nested buttons (invalid HTML, breaks React hydration) */}
      <div className="flex w-full items-center gap-2 p-4">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="flex min-w-0 flex-1 items-center gap-3 text-left active:opacity-90"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-sm font-bold text-zinc-400">
            {complete ? <CheckCircle2 size={20} className="text-emerald-400" /> : index + 1}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                {exercise.muscleGroup}
              </span>
              {exercise.isCompound && (
                <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-600">Compound</span>
              )}
            </div>
            <h3 className={`mt-0.5 truncate text-[15px] font-semibold ${complete ? "text-zinc-400" : "text-white"}`}>
              {exercise.name}
            </h3>
            <p className="text-[11px] text-zinc-500">
              {done}/{total} sets · {exercise.sets[0]?.targetReps ?? ""} reps
            </p>
          </div>
          <div className="shrink-0 text-zinc-600">
            {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenTutorial}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-blue-400 active:scale-90"
          aria-label="View tutorial"
        >
          <Info size={16} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="mx-4 h-1 overflow-hidden rounded-full bg-white/[0.05]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Body */}
      {!collapsed && (
        <div className="space-y-2 p-4">
          {/* Column headers — widths match SetRow flex layout */}
          <div className="flex items-center gap-2 px-2 text-[9px] font-bold uppercase tracking-wider text-zinc-600">
            <span className="w-8 shrink-0 text-center">Set</span>
            <span className="min-w-0 flex-1 text-center">Prev</span>
            <span className="w-[58px] shrink-0 text-center">Kg</span>
            <span className="w-[58px] shrink-0 text-center">Reps</span>
            <span className="w-9 shrink-0 text-center">Done</span>
            <span className="w-6 shrink-0" />
          </div>

          {exercise.sets.map((set, i) => (
            <SetRow
              key={i}
              set={set}
              canRemove={exercise.sets.length > 1}
              onChange={(patch) => onUpdateSet(i, patch)}
              onToggleComplete={() => handleToggleComplete(i)}
              onCycleType={() => cycleType(i)}
              onRemove={() => onRemoveSet(i)}
            />
          ))}

          {/* Add set buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => onAddSet("normal")}
              className="flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-2 text-xs font-semibold text-zinc-300 active:scale-95"
            >
              <Plus size={13} /> Add set
            </button>
            <button
              onClick={() => onAddSet("warmup")}
              className="flex items-center gap-1.5 rounded-lg bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-400 active:scale-95"
            >
              <Flame size={13} /> Warm-up
            </button>
            <button
              onClick={() => onAddSet("dropset")}
              className="flex items-center gap-1.5 rounded-lg bg-purple-400/10 px-3 py-2 text-xs font-semibold text-purple-400 active:scale-95"
            >
              <ArrowDownWideNarrow size={13} /> Drop set
            </button>
          </div>

          {/* Notes */}
          <div className="pt-1">
            <button
              onClick={() => setShowNotes((s) => !s)}
              className="text-[11px] font-medium text-zinc-500 hover:text-zinc-300"
            >
              {showNotes ? "Hide notes" : "Add note"}
            </button>
            {showNotes && (
              <textarea
                value={exercise.notes ?? ""}
                onChange={(e) => onNotes(e.target.value)}
                placeholder="How did this exercise feel?"
                rows={2}
                className="mt-2 w-full resize-none rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[13px] text-white placeholder-zinc-600 outline-none focus:border-emerald-400/40"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function guessReps(target?: string): number {
  if (!target) return 0;
  const m = target.match(/\d+/);
  return m ? parseInt(m[0]) : 0;
}
