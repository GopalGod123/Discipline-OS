"use client";

import { Apple, ShieldAlert } from "lucide-react";
import { DietMealCard } from "@/components/DietMeal";
import { HydrationTracker } from "@/components/HydrationTracker";
import { BloatingTracker } from "@/components/BloatingTracker";
import { useDayLog } from "@/hooks/useStore";
import { store } from "@/lib/store";
import dietData from "@/data/diet.json";
import type { DietMeal } from "@/lib/types";

const meals = dietData as DietMeal[];

const ANTI_BLOATING_TIPS = [
  "Walk 10 minutes after every meal",
  "Don't lie down for 30 min after eating",
  "Chew food slowly — 20+ chews per bite",
  "Avoid heavy meals after 9 PM",
  "Drink water between meals, not during",
  "Limit carbonated drinks and chewing gum",
];

export default function DietPage() {
  const today = store.formatDate(new Date());
  const { log, patchLog } = useDayLog(today);

  return (
    <div className="space-y-5 pb-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-orange-400/60">
          Diet Plan
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-3xl font-bold tracking-tight text-white">
          <Apple size={26} className="text-orange-400" />
          Nutrition
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Vegetarian high-protein &middot; target ~170g protein/day
        </p>
      </header>

      {/* Hydration */}
      <HydrationTracker
        glasses={log.waterGlasses}
        target={10}
        onChange={(glasses) => patchLog({ waterGlasses: glasses })}
      />

      {/* Bloating */}
      <BloatingTracker
        value={log.bloating}
        onChange={(level) => patchLog({ bloating: level })}
      />

      {/* Meals */}
      <section className="space-y-2.5">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">
          Today&apos;s Meals
        </h2>
        {meals.map((meal) => (
          <DietMealCard key={meal.label} meal={meal} />
        ))}
      </section>

      {/* Anti-bloating tips */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2">
          <ShieldAlert size={14} className="text-yellow-500/70" />
          <h2 className="text-[11px] font-bold uppercase tracking-[0.15em] text-yellow-500/70">
            Anti-Bloating Rules
          </h2>
        </div>
        <div className="rounded-xl border border-yellow-500/[0.08] bg-yellow-500/[0.03] p-4">
          <ul className="space-y-2">
            {ANTI_BLOATING_TIPS.map((tip) => (
              <li
                key={tip}
                className="flex items-start gap-2.5 text-[13px] text-zinc-400"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-yellow-500/40" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
