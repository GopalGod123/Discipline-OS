import type { WorkoutSession, WorkoutTotals } from "./types";

/** Elapsed active seconds, excluding paused time. */
export function elapsedSeconds(session: WorkoutSession, now = Date.now()): number {
  const start = new Date(session.startedAt).getTime();
  const end = session.endedAt ? new Date(session.endedAt).getTime() : now;
  let paused = session.pausedAccumMs;
  if (session.pausedAt) {
    paused += now - new Date(session.pausedAt).getTime();
  }
  return Math.max(0, Math.round((end - start - paused) / 1000));
}

export function computeTotals(session: WorkoutSession, now = Date.now()): WorkoutTotals {
  let totalSets = 0;
  let completedSets = 0;
  let totalVolume = 0;

  for (const ex of session.exercises) {
    for (const s of ex.sets) {
      totalSets++;
      if (s.completed) {
        completedSets++;
        totalVolume += s.weight * s.reps;
      }
    }
  }

  const durationSeconds = elapsedSeconds(session, now);
  // Rough estimate: ~0.04 kcal per kg lifted + ~5 kcal per active minute
  const caloriesEstimate = Math.round(totalVolume * 0.04 + (durationSeconds / 60) * 5);

  return { durationSeconds, totalVolume, totalSets, completedSets, caloriesEstimate };
}

export function exerciseProgress(ex: { sets: { completed: boolean }[] }): {
  done: number;
  total: number;
  complete: boolean;
} {
  const total = ex.sets.length;
  const done = ex.sets.filter((s) => s.completed).length;
  return { done, total, complete: total > 0 && done === total };
}
