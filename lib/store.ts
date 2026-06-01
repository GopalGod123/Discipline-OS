import type { DayLog, WeightEntry, GymLog, DayHistory } from "./types";

const PREFIX = "dos:";

function key(k: string): string {
  return `${PREFIX}${k}`;
}

function get<T>(k: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key(k));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function set<T>(k: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key(k), JSON.stringify(value));
  } catch {
    // Private mode / quota — app should not crash on mobile Safari
  }
}

function remove(k: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(key(k));
  } catch {
    //
  }
}

// ─── Date index ───────────────────────────────────────────
// Keeps a list of all dates that have data so we can iterate history
const DATE_INDEX_KEY = "date-index";

function getDateIndex(): string[] {
  return get<string[]>(DATE_INDEX_KEY) ?? [];
}

function addToDateIndex(date: string): void {
  const idx = getDateIndex();
  if (!idx.includes(date)) {
    idx.push(date);
    idx.sort();
    set(DATE_INDEX_KEY, idx);
  }
}

// ─── DayLog ───────────────────────────────────────────────
const DAY_LOG_PREFIX = "daylog:";

function emptyDayLog(date: string): DayLog {
  return { date, completed: {}, bloating: null, waterGlasses: 0 };
}

function getDayLog(date: string): DayLog {
  return get<DayLog>(`${DAY_LOG_PREFIX}${date}`) ?? emptyDayLog(date);
}

function saveDayLog(date: string, patch: Partial<DayLog>): DayLog {
  const current = getDayLog(date);
  const updated: DayLog = { ...current, ...patch, date };
  if (patch.completed) {
    updated.completed = { ...current.completed, ...patch.completed };
  }
  set(`${DAY_LOG_PREFIX}${date}`, updated);
  addToDateIndex(date);
  return updated;
}

// ─── GymLog ───────────────────────────────────────────────
const GYM_LOG_PREFIX = "gymlog:";

function emptyGymLog(date: string, dayLabel: string): GymLog {
  return { date, dayLabel, completed: {} };
}

function getGymLog(date: string): GymLog | null {
  return get<GymLog>(`${GYM_LOG_PREFIX}${date}`);
}

function saveGymLog(date: string, dayLabel: string, exerciseName: string, done: boolean): GymLog {
  const current = getGymLog(date) ?? emptyGymLog(date, dayLabel);
  current.completed[exerciseName] = done;
  current.dayLabel = dayLabel;
  set(`${GYM_LOG_PREFIX}${date}`, current);
  addToDateIndex(date);
  return current;
}

// ─── Streak ───────────────────────────────────────────────
function getStreak(): number {
  let streak = 0;
  const d = new Date();
  d.setDate(d.getDate() - 1);

  for (let i = 0; i < 365; i++) {
    const dateStr = formatDate(d);
    const log = getDayLog(dateStr);
    const entries = Object.values(log.completed);
    if (entries.length === 0) break;
    const completionRate = entries.filter(Boolean).length / entries.length;
    if (completionRate < 0.8) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// ─── Weight history ───────────────────────────────────────
function getWeightHistory(days = 90): WeightEntry[] {
  const entries: WeightEntry[] = [];
  const d = new Date();
  for (let i = 0; i < days; i++) {
    const dateStr = formatDate(d);
    const log = getDayLog(dateStr);
    if (log.weight != null) {
      entries.unshift({ date: dateStr, kg: log.weight });
    }
    d.setDate(d.getDate() - 1);
  }
  return entries;
}

// ─── Full history ─────────────────────────────────────────
function getHistory(days = 30): DayHistory[] {
  const history: DayHistory[] = [];
  const d = new Date();

  for (let i = 0; i < days; i++) {
    const dateStr = formatDate(d);
    const log = getDayLog(dateStr);
    const gymLog = getGymLog(dateStr);
    const entries = Object.values(log.completed);
    const total = entries.length;
    const done = entries.filter(Boolean).length;

    if (total > 0 || gymLog || log.weight != null || log.waterGlasses > 0) {
      const gymEntries = gymLog ? Object.values(gymLog.completed) : [];
      history.unshift({
        date: dateStr,
        completionPct: total > 0 ? Math.round((done / total) * 100) : 0,
        tasksCompleted: done,
        tasksTotal: total,
        waterGlasses: log.waterGlasses,
        bloating: log.bloating,
        weight: log.weight,
        gymDay: gymLog?.dayLabel,
        gymCompleted: gymEntries.filter(Boolean).length,
        gymTotal: gymEntries.length,
      });
    }

    d.setDate(d.getDate() - 1);
  }
  return history;
}

// ─── Helpers ──────────────────────────────────────────────
function formatDate(d: Date): string {
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${mo}-${day}`;
}

export const store = {
  get,
  set,
  remove,
  getDayLog,
  saveDayLog,
  getGymLog,
  saveGymLog,
  getStreak,
  getWeightHistory,
  getHistory,
  getDateIndex,
  formatDate,
};
