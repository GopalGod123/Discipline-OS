"use client";

import { useState } from "react";
import { Settings, Scale, Bell, BellOff, User, Database } from "lucide-react";
import { useDayLog } from "@/hooks/useStore";
import { useTodaySchedule } from "@/hooks/useSchedule";
import { useNotifications } from "@/hooks/useNotifications";
import { store } from "@/lib/store";

export default function SettingsPage() {
  const today = store.formatDate(new Date());
  const { log, patchLog } = useDayLog(today);
  const blocks = useTodaySchedule();
  const { permission, requestPermission } = useNotifications(blocks);

  const [weightInput, setWeightInput] = useState(
    log.weight != null ? String(log.weight) : "",
  );

  const saveWeight = () => {
    const kg = parseFloat(weightInput);
    if (!isNaN(kg) && kg > 30 && kg < 200) {
      patchLog({ weight: kg });
    }
  };

  return (
    <div className="space-y-5 pb-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-500">
          Settings
        </p>
        <h1 className="mt-1 flex items-center gap-2.5 text-3xl font-bold tracking-tight text-white">
          <Settings size={26} className="text-zinc-400" />
          Preferences
        </h1>
      </header>

      {/* Weight */}
      <section className="glass-card-raised p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/15">
            <Scale size={16} className="text-emerald-400" />
          </div>
          <h2 className="text-sm font-semibold text-white">Log Today&apos;s Weight</h2>
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="number"
            step="0.1"
            min="30"
            max="200"
            placeholder="e.g. 74.0"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition-all focus:border-emerald-400/30 focus:bg-white/[0.05]"
          />
          <button
            onClick={saveWeight}
            className="shrink-0 rounded-xl bg-emerald-400/15 px-5 py-2.5 text-sm font-semibold text-emerald-400 transition-all active:scale-95 hover:bg-emerald-400/25"
          >
            Save
          </button>
        </div>
        {log.weight != null && (
          <p className="mt-2 text-xs text-zinc-500">
            Current: <span className="font-semibold text-white">{log.weight} kg</span>
          </p>
        )}
      </section>

      {/* Notifications */}
      <section className="glass-card-raised p-4">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${
            permission === "granted" ? "bg-emerald-400/15" : "bg-white/[0.06]"
          }`}>
            {permission === "granted" ? (
              <Bell size={16} className="text-emerald-400" />
            ) : (
              <BellOff size={16} className="text-zinc-400" />
            )}
          </div>
          <h2 className="text-sm font-semibold text-white">Notifications</h2>
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          Get reminders 10 minutes before each scheduled task.
        </p>

        {permission === "granted" ? (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-400/[0.06] px-4 py-2.5">
            <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.4)]" />
            <span className="text-xs font-medium text-emerald-400">Notifications enabled</span>
          </div>
        ) : permission === "denied" ? (
          <div className="mt-3 rounded-xl bg-red-400/[0.06] px-4 py-2.5">
            <span className="text-xs text-red-400">
              Notifications blocked. Enable them in your browser settings.
            </span>
          </div>
        ) : permission === "unsupported" ? (
          <div className="mt-3 rounded-xl bg-white/[0.03] px-4 py-2.5">
            <span className="text-xs text-zinc-500">
              Notifications not supported in this browser.
            </span>
          </div>
        ) : (
          <button
            onClick={requestPermission}
            className="mt-3 rounded-xl bg-blue-400/15 px-5 py-2.5 text-sm font-semibold text-blue-400 transition-all active:scale-95 hover:bg-blue-400/25"
          >
            Enable Notifications
          </button>
        )}
      </section>

      {/* Profile */}
      <section className="glass-card-raised p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-400/15">
            <User size={16} className="text-purple-400" />
          </div>
          <h2 className="text-sm font-semibold text-white">Profile</h2>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            ["Height", "5'6\" (167 cm)"],
            ["Target", "64-68 kg lean"],
            ["Diet", "Veg (no chicken)"],
            ["Gym", "PPL (Mon-Sat)"],
            ["Work", "9 AM - 6 PM"],
            ["IELTS", "Night study"],
          ].map(([label, val]) => (
            <div key={label} className="rounded-lg bg-white/[0.03] px-3 py-2">
              <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-600">{label}</p>
              <p className="mt-0.5 text-xs font-medium text-zinc-300">{val}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Data */}
      <section className="glass-card p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06]">
            <Database size={16} className="text-zinc-400" />
          </div>
          <h2 className="text-sm font-semibold text-white">Data Storage</h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          All data is stored locally on your device. Nothing is sent to any server.
          Edit <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[11px] text-zinc-300">data/schedule.json</code> to customize your daily routine.
        </p>
      </section>
    </div>
  );
}
