"use client";

import { Frown, Meh, Smile } from "lucide-react";

type Level = "low" | "medium" | "high";

interface Props {
  value: Level | null;
  onChange: (level: Level) => void;
}

const levels: { key: Level; label: string; icon: typeof Smile; color: string; activeClasses: string }[] = [
  { key: "low", label: "Low", icon: Smile, color: "text-emerald-400", activeClasses: "border-emerald-400/30 bg-emerald-400/10" },
  { key: "medium", label: "Medium", icon: Meh, color: "text-yellow-400", activeClasses: "border-yellow-400/30 bg-yellow-400/10" },
  { key: "high", label: "High", icon: Frown, color: "text-red-400", activeClasses: "border-red-400/30 bg-red-400/10" },
];

export function BloatingTracker({ value, onChange }: Props) {
  return (
    <div className="glass-card-raised p-4">
      <h3 className="text-sm font-semibold text-white">Bloating Level</h3>
      <p className="mt-0.5 text-[11px] text-zinc-500">How does your stomach feel today?</p>

      <div className="mt-3 flex gap-2.5">
        {levels.map(({ key, label, icon: Icon, color, activeClasses }) => {
          const active = value === key;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              className={`flex flex-1 flex-col items-center gap-1.5 rounded-xl border py-3 transition-all active:scale-95 ${
                active ? activeClasses : "border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.04]"
              }`}
            >
              <Icon size={22} className={active ? color : "text-zinc-600"} />
              <span
                className={`text-[11px] font-semibold ${
                  active ? color : "text-zinc-500"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
