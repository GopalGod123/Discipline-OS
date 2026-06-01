"use client";

import { Pause, Play, SkipForward, Plus, Minus } from "lucide-react";
import { useRestTimer } from "../timer/RestTimerProvider";

function fmt(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function RestTimerBar() {
  const { active, paused, totalSeconds, remainingSeconds, label, pause, resume, skip, addSeconds } =
    useRestTimer();

  if (!active) return null;

  const pct = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;
  const size = 44;
  const stroke = 4;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="fixed inset-x-0 bottom-[68px] z-[55] px-3">
      <div className="mx-auto flex max-w-2xl items-center gap-3 rounded-2xl border border-emerald-400/20 bg-[#0c1512]/95 p-3 shadow-2xl shadow-emerald-500/10 backdrop-blur-xl">
        {/* Countdown ring */}
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="#34d399"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 0.3s linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums text-emerald-400">
            {fmt(remainingSeconds)}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/70">
            {label}
          </p>
          <p className="truncate text-sm font-semibold text-white">Next set starts in {fmt(remainingSeconds)}</p>
        </div>

        {/* Adjust */}
        <button
          onClick={() => addSeconds(-15)}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-300 active:scale-90"
          aria-label="Subtract 15 seconds"
        >
          <Minus size={14} />
        </button>
        <button
          onClick={() => addSeconds(15)}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-300 active:scale-90"
          aria-label="Add 15 seconds"
        >
          <Plus size={14} />
        </button>

        {/* Pause / resume */}
        <button
          onClick={paused ? resume : pause}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-400 active:scale-90"
          aria-label={paused ? "Resume" : "Pause"}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>

        {/* Skip */}
        <button
          onClick={skip}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.05] text-zinc-300 active:scale-90"
          aria-label="Skip rest"
        >
          <SkipForward size={16} />
        </button>
      </div>
    </div>
  );
}
