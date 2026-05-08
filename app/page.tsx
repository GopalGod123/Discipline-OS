"use client";

import { useMemo } from "react";
import { CalendarDays, Bell, BellOff, Zap, Droplets, Target } from "lucide-react";
import { TimelineView } from "@/components/TimelineView";
import { useTodaySchedule } from "@/hooks/useSchedule";
import { useNow } from "@/hooks/useNow";
import { useDayLog } from "@/hooks/useStore";
import { useNotifications } from "@/hooks/useNotifications";
import { store } from "@/lib/store";
import gymData from "@/data/gym.json";
import type { GymDay } from "@/lib/types";

const gymDays = gymData as GymDay[];

function getGymLabel(day: number): string {
  const found = gymDays.find((g) => g.dayNumbers.includes(day));
  return found?.label ?? "REST";
}

export default function TimelinePage() {
  const now = useNow();
  const today = store.formatDate(now);
  const blocks = useTodaySchedule();
  const { log, toggleTask } = useDayLog(today);
  const { permission, requestPermission } = useNotifications(blocks);

  const dayName = now.toLocaleDateString("en-IN", { weekday: "long" });
  const dateStr = now.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const gymLabel = getGymLabel(now.getDay());

  const stats = useMemo(() => {
    const total = blocks.length;
    const done = blocks.filter((b) => log.completed[b.id]).length;
    return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [blocks, log.completed]);

  return (
    <div className="space-y-5 pb-6">
      {/* Notification banner */}
      {permission === "default" && (
        <button
          onClick={requestPermission}
          className="glass-card flex w-full items-center gap-3 px-4 py-3 text-left transition-all active:scale-[0.99]"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15">
            <Bell size={16} className="text-blue-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-zinc-200">Enable Reminders</p>
            <p className="text-[11px] text-zinc-500">
              Get notified 10 min before each task
            </p>
          </div>
        </button>
      )}

      {permission === "granted" && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-500/[0.06] px-3 py-2">
          <Bell size={13} className="text-emerald-400/70" />
          <span className="text-[11px] text-emerald-400/70">
            Reminders active
          </span>
        </div>
      )}

      {permission === "denied" && (
        <div className="flex items-center gap-2 rounded-xl bg-red-500/[0.06] px-3 py-2">
          <BellOff size={13} className="text-red-400/70" />
          <span className="text-[11px] text-red-400/70">
            Notifications blocked — enable in browser settings
          </span>
        </div>
      )}

      {/* Header */}
      <header>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-emerald-400/60">
              Discipline OS
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              {dayName}
            </h1>
          </div>
          <div className="mb-1 text-right">
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              <Zap size={10} />
              {gymLabel}
            </span>
          </div>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
          <CalendarDays size={12} />
          {dateStr}
        </div>
      </header>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="glass-card-raised px-4 py-3">
          <div className="flex items-center gap-1.5">
            <Target size={12} className="text-emerald-400" />
            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">Done</p>
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-white">
            {stats.done}
            <span className="text-base font-normal text-zinc-600">/{stats.total}</span>
          </p>
        </div>
        <div className="glass-card-raised px-4 py-3">
          <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">Progress</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-emerald-400">{stats.pct}%</p>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>
        <div className="glass-card-raised px-4 py-3">
          <div className="flex items-center gap-1.5">
            <Droplets size={12} className="text-cyan-400" />
            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">Water</p>
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-cyan-400">
            {log.waterGlasses}
            <span className="text-base font-normal text-zinc-600">/10</span>
          </p>
        </div>
      </div>

      {/* Timeline */}
      <section>
        <TimelineView
          blocks={blocks}
          completed={log.completed}
          onToggle={toggleTask}
          now={now}
        />
      </section>
    </div>
  );
}
