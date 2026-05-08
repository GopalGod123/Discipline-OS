"use client";

import { useState } from "react";
import { ExternalLink, Check, ChevronDown, ChevronUp } from "lucide-react";
import type { GymDay as GymDayType, GymExercise } from "@/lib/types";

interface Props {
  day: GymDayType;
  completedExercises: Record<string, boolean>;
  onToggleExercise: (name: string) => void;
}

function ExerciseRow({
  ex,
  idx,
  done,
  onToggle,
}: {
  ex: GymExercise;
  idx: number;
  done: boolean;
  onToggle: () => void;
}) {
  const [showNotes, setShowNotes] = useState(false);

  return (
    <div
      className={`rounded-xl border px-4 py-3 transition-all duration-200 ${
        done
          ? "border-emerald-400/10 bg-emerald-400/[0.03] opacity-50"
          : "border-white/[0.04] bg-white/[0.02]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/[0.06] text-[10px] font-bold text-zinc-500">
              {idx + 1}
            </span>
            <h4
              className={`text-[14px] font-semibold ${
                done ? "text-zinc-500 line-through" : "text-white"
              }`}
            >
              {ex.name}
            </h4>
            {ex.videoUrl && (
              <a
                href={ex.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-500/10 text-blue-400 transition-colors hover:bg-blue-500/20"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={10} />
              </a>
            )}
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            {ex.sets} sets &times; {ex.reps}
          </p>
        </div>

        <button
          onClick={onToggle}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-[1.5px] transition-all duration-200 active:scale-90 ${
            done
              ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-400"
              : "border-zinc-700/60 bg-white/[0.02] text-transparent hover:border-zinc-600"
          }`}
        >
          <Check size={14} strokeWidth={3} />
        </button>
      </div>

      {ex.notes && (
        <div className="mt-2">
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="flex items-center gap-1 text-[10px] text-zinc-600 transition-colors hover:text-zinc-400"
          >
            {showNotes ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
            {showNotes ? "Hide" : "Tip"}
          </button>
          {showNotes && (
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{ex.notes}</p>
          )}
        </div>
      )}
    </div>
  );
}

export function GymDayView({ day, completedExercises, onToggleExercise }: Props) {
  return (
    <div className="space-y-6">
      {day.muscleGroups.map((mg) => (
        <div key={mg.name} className="space-y-2.5">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">
            {mg.name}
          </h3>
          <div className="space-y-2">
            {mg.exercises.map((ex, i) => (
              <ExerciseRow
                key={ex.name}
                ex={ex}
                idx={i}
                done={!!completedExercises[ex.name]}
                onToggle={() => onToggleExercise(ex.name)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
