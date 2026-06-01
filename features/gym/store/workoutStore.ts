import type { WorkoutSession, WorkoutTotals } from "../types";

const ACTIVE_KEY = "dos:gym:activeSession";
const HISTORY_KEY = "dos:gym:history";
const ARCHIVE_KEY = "dos:gym:archives";
const PR_KEY = "dos:gym:prs";

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    //
  }
}

function del(key: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(key);
  } catch {
    //
  }
}

// ── Active session ────────────────────────────────────────
export function loadActiveSession(): WorkoutSession | null {
  return read<WorkoutSession>(ACTIVE_KEY);
}

export function saveActiveSession(session: WorkoutSession): void {
  write(ACTIVE_KEY, session);
}

export function clearActiveSession(): void {
  del(ACTIVE_KEY);
}

// ── History (summary cards) ───────────────────────────────
export interface HistoryEntry extends WorkoutTotals {
  clientId: string;
  dayLabel: string;
  date: string;
  startedAt: string;
  endedAt: string;
}

export function loadHistory(): HistoryEntry[] {
  return read<HistoryEntry[]>(HISTORY_KEY) ?? [];
}

export function pushHistory(entry: HistoryEntry): void {
  const history = loadHistory();
  const next = [entry, ...history.filter((h) => h.clientId !== entry.clientId)].slice(0, 90);
  write(HISTORY_KEY, next);
}

// ── Full session archive (exercise-level detail for stats) ─
export interface ArchivedExercise {
  exerciseId: string;
  name: string;
  muscleGroup: string;
  completedSets: number;
  totalSets: number;
  bestWeight: number;
  bestReps: number;
  volume: number;
}

export interface SessionArchive {
  clientId: string;
  dayLabel: string;
  date: string; // YYYY-MM-DD
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  totalVolume: number;
  completedSets: number;
  caloriesEstimate: number;
  exercises: ArchivedExercise[];
}

export function archiveCompletedSession(session: WorkoutSession, totals: WorkoutTotals): SessionArchive {
  const exercises: ArchivedExercise[] = session.exercises.map((ex) => {
    let completedSets = 0;
    let bestWeight = 0;
    let bestReps = 0;
    let volume = 0;
    for (const s of ex.sets) {
      if (!s.completed) continue;
      completedSets++;
      volume += s.weight * s.reps;
      if (s.weight > bestWeight) bestWeight = s.weight;
      if (s.reps > bestReps) bestReps = s.reps;
    }
    return {
      exerciseId: ex.exerciseId,
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      completedSets,
      totalSets: ex.sets.length,
      bestWeight,
      bestReps,
      volume,
    };
  });

  const archive: SessionArchive = {
    clientId: session.clientId,
    dayLabel: session.dayLabel,
    date: session.date,
    startedAt: session.startedAt,
    endedAt: session.endedAt ?? new Date().toISOString(),
    durationSeconds: totals.durationSeconds,
    totalVolume: totals.totalVolume,
    completedSets: totals.completedSets,
    caloriesEstimate: totals.caloriesEstimate,
    exercises,
  };

  const archives = loadArchives();
  const next = [archive, ...archives.filter((a) => a.clientId !== archive.clientId)].slice(0, 120);
  write(ARCHIVE_KEY, next);
  return archive;
}

export function loadArchives(): SessionArchive[] {
  return read<SessionArchive[]>(ARCHIVE_KEY) ?? [];
}

export function getArchivesForMonth(year: number, month: number): SessionArchive[] {
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  return loadArchives().filter((a) => a.date.startsWith(prefix));
}

// ── Personal records ──────────────────────────────────────
export interface LocalPR {
  exerciseId: string;
  exerciseName: string;
  bestVolume: number;
  bestWeight: number;
  bestReps: number;
}

export function loadPRs(): Record<string, LocalPR> {
  return read<Record<string, LocalPR>>(PR_KEY) ?? {};
}

export function updateLocalPRs(session: WorkoutSession): string[] {
  const prs = loadPRs();
  const newPRs: string[] = [];

  for (const ex of session.exercises) {
    let bestVolume = 0;
    let bestWeight = 0;
    let bestReps = 0;
    for (const s of ex.sets) {
      if (!s.completed) continue;
      const vol = s.weight * s.reps;
      if (vol > bestVolume) bestVolume = vol;
      if (s.weight > bestWeight) bestWeight = s.weight;
      if (s.reps > bestReps) bestReps = s.reps;
    }
    if (bestVolume === 0) continue;

    const existing = prs[ex.exerciseId];
    if (!existing || bestVolume > existing.bestVolume) {
      prs[ex.exerciseId] = {
        exerciseId: ex.exerciseId,
        exerciseName: ex.name,
        bestVolume,
        bestWeight,
        bestReps,
      };
      newPRs.push(ex.exerciseId);
    }
  }

  write(PR_KEY, prs);
  return newPRs;
}
