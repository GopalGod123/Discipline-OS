"use client";

import { useEffect } from "react";
import { X, Target, Lightbulb, AlertTriangle, PlayCircle } from "lucide-react";
import type { ExerciseSession } from "../types";

interface Props {
  exercise: ExerciseSession | null;
  onClose: () => void;
}

export function TutorialModal({ exercise, onClose }: Props) {
  useEffect(() => {
    if (!exercise) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [exercise, onClose]);

  if (!exercise) return null;
  const t = exercise.tutorial;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0f0f14] p-5 pb-8 shadow-2xl animate-fade-in sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="rounded-md bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              {exercise.muscleGroup}
            </span>
            <h2 className="mt-2 text-xl font-bold text-white">{exercise.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-zinc-400 active:scale-90"
          >
            <X size={18} />
          </button>
        </div>

        {/* Video */}
        <div className="mt-4 aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-black">
          {t?.videoUrl ? (
            <iframe
              src={t.videoUrl}
              title={`${exercise.name} tutorial`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-600">
              <PlayCircle size={32} />
              <span className="text-xs">No demo video available</span>
            </div>
          )}
        </div>

        {/* How to perform */}
        {t?.cues && t.cues.length > 0 && (
          <Section icon={<Lightbulb size={14} className="text-yellow-400" />} title="How to perform">
            <ul className="space-y-1.5">
              {t.cues.map((c, i) => (
                <li key={i} className="flex gap-2 text-[13px] text-zinc-300">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400/60" />
                  {c}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Common mistakes */}
        {t?.mistakes && t.mistakes.length > 0 && (
          <Section icon={<AlertTriangle size={14} className="text-red-400" />} title="Common mistakes">
            <ul className="space-y-1.5">
              {t.mistakes.map((m, i) => (
                <li key={i} className="flex gap-2 text-[13px] text-zinc-400">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-red-400/50" />
                  {m}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Target muscles */}
        {t?.muscles && t.muscles.length > 0 && (
          <Section icon={<Target size={14} className="text-emerald-400" />} title="Target muscles">
            <div className="flex flex-wrap gap-2">
              {t.muscles.map((m) => (
                <span
                  key={m}
                  className="rounded-lg bg-white/[0.05] px-3 py-1 text-xs font-medium text-zinc-300"
                >
                  {m}
                </span>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">{title}</h3>
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
