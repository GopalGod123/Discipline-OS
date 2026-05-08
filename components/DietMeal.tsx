"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Flame, Beef } from "lucide-react";
import { formatTime12h } from "@/hooks/useNow";
import type { DietMeal as DietMealType } from "@/lib/types";

interface Props {
  meal: DietMealType;
}

export function DietMealCard({ meal }: Props) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3"
      >
        <div className="flex items-center gap-3">
          <span className="text-[12px] font-semibold tabular-nums text-zinc-500">
            {formatTime12h(meal.time)}
          </span>
          <h3 className="text-[14px] font-semibold text-white">{meal.label}</h3>
        </div>
        <div className="flex items-center gap-2">
          {meal.protein && (
            <span className="flex items-center gap-1 rounded-md bg-orange-500/10 px-2 py-0.5 text-[10px] font-bold text-orange-400">
              <Beef size={10} />
              {meal.protein}
            </span>
          )}
          {meal.calories && (
            <span className="flex items-center gap-1 rounded-md bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-400">
              <Flame size={10} />
              {meal.calories}
            </span>
          )}
          {expanded ? (
            <ChevronUp size={14} className="text-zinc-600" />
          ) : (
            <ChevronDown size={14} className="text-zinc-600" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-white/[0.04] px-4 py-3 space-y-2">
          <ul className="space-y-1.5">
            {meal.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[13px] text-zinc-400">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-600" />
                {item}
              </li>
            ))}
          </ul>
          {meal.notes && (
            <p className="text-[11px] italic text-zinc-600">{meal.notes}</p>
          )}
        </div>
      )}
    </div>
  );
}
