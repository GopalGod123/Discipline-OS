"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import {
  LayoutDashboard,
  CheckCircle2,
  ListTodo,
  Droplets,
  Flame,
  Dumbbell,
  TrendingDown,
  Scale,
  History,
} from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";
import { StatCard } from "@/components/StatCard";
import { WeightChart } from "@/components/WeightChart";
import { HistoryList } from "@/components/HistoryList";
const GymStatsPanel = dynamic(
  () => import("@/components/GymStatsPanel").then((m) => m.GymStatsPanel),
  {
    ssr: false,
    loading: () => (
      <div className="h-32 animate-pulse rounded-2xl border border-white/[0.04] bg-white/[0.02]" />
    ),
  },
);
import { useTodaySchedule } from "@/hooks/useSchedule";
import { useDayLog } from "@/hooks/useStore";
import { store } from "@/lib/store";
import gymData from "@/data/gym.json";
import type { GymDay } from "@/lib/types";

const gymDays = gymData as GymDay[];

function getGymLabel(day: number): string {
  return gymDays.find((g) => g.dayNumbers.includes(day))?.label ?? "REST";
}

const BLOATING_DISPLAY: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "text-emerald-400" },
  medium: { label: "Medium", color: "text-yellow-400" },
  high: { label: "High", color: "text-red-400" },
};

export default function DashboardPage() {
  const today = store.formatDate(new Date());
  const blocks = useTodaySchedule();
  const { log } = useDayLog(today);

  const streak = useMemo(() => store.getStreak(), []);
  const weightHistory = useMemo(() => store.getWeightHistory(90), []);
  const history = useMemo(() => store.getHistory(30), []);

  const stats = useMemo(() => {
    const total = blocks.length;
    const done = blocks.filter((b) => log.completed[b.id]).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }, [blocks, log.completed]);

  const dayOfWeek = new Date().getDay();
  const gymLabel = getGymLabel(dayOfWeek);
  const bloatingInfo = log.bloating ? BLOATING_DISPLAY[log.bloating] : null;
  const latestWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].kg : null;

  return (
    <div className="space-y-6 pb-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-blue-400/60">
          Dashboard
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-3xl font-bold tracking-tight text-white">
          <LayoutDashboard size={26} className="text-blue-400" />
          Overview
        </h1>
      </header>

      {/* Progress ring */}
      <div className="glass-card-raised flex justify-center py-6">
        <ProgressRing percent={stats.pct} label="Today's Progress" />
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <StatCard
          icon={<CheckCircle2 size={14} />}
          label="Completed"
          value={stats.done}
          sub={`/ ${stats.total}`}
          color="text-emerald-400"
        />
        <StatCard
          icon={<ListTodo size={14} />}
          label="Pending"
          value={stats.total - stats.done}
          color="text-white"
        />
        <StatCard
          icon={<Flame size={14} />}
          label="Streak"
          value={streak}
          sub="days"
          color="text-orange-400"
        />
        <StatCard
          icon={<Droplets size={14} />}
          label="Water"
          value={log.waterGlasses}
          sub="/ 10"
          color="text-cyan-400"
        />
        <StatCard
          icon={<Dumbbell size={14} />}
          label="Gym Day"
          value={gymLabel}
          color="text-emerald-400"
        />
        <StatCard
          icon={<TrendingDown size={14} />}
          label="Bloating"
          value={bloatingInfo?.label ?? "—"}
          color={bloatingInfo?.color ?? "text-zinc-500"}
        />
      </div>

      {/* Gym workouts — monthly exercise history */}
      <GymStatsPanel />

      {/* Weight */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale size={14} className="text-zinc-500" />
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">
              Weight
            </span>
          </div>
          {latestWeight && (
            <span className="text-sm font-bold text-white">
              {latestWeight} kg
            </span>
          )}
        </div>
        <WeightChart entries={weightHistory} />
      </div>

      {/* History */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <History size={14} className="text-zinc-500" />
          <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-400">
            Last 30 Days
          </span>
        </div>
        <HistoryList history={history} />
      </div>
    </div>
  );
}
