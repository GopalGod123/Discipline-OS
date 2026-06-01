"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { store as coreStore } from "@/lib/store";
import type { CatalogDay } from "../types";
import type { ExerciseSession, SetLog, WorkoutSession } from "../types";
import {
  archiveCompletedSession,
  clearActiveSession,
  loadActiveSession,
  pushHistory,
  saveActiveSession,
  updateLocalPRs,
} from "../store/workoutStore";
import { computeTotals } from "../totals";

function uid(): string {
  return `w_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function buildSession(day: CatalogDay): WorkoutSession {
  const exercises: ExerciseSession[] = day.exercises.map((ex) => ({
    exerciseId: ex.exerciseId,
    name: ex.name,
    muscleGroup: ex.muscleGroup,
    isCompound: ex.isCompound,
    defaultRestSeconds: ex.defaultRestSeconds,
    tutorial: ex.tutorial,
    sets: Array.from({ length: ex.defaultSets }, (_, i) => ({
      setNumber: i + 1,
      setType: "normal" as const,
      targetReps: ex.targetReps,
      reps: 0,
      weight: 0,
      completed: false,
      restSeconds: ex.defaultRestSeconds,
    })),
  }));

  return {
    clientId: uid(),
    userId: "local",
    dayLabel: day.label,
    date: coreStore.formatDate(new Date()),
    startedAt: new Date().toISOString(),
    pausedAccumMs: 0,
    status: "active",
    activeExerciseIndex: 0,
    exercises,
  };
}

export function useWorkoutSession() {
  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const syncRef = useRef<(s: WorkoutSession) => void>(() => {});

  useEffect(() => {
    setSession(loadActiveSession());
    setHydrated(true);
  }, []);

  const commit = useCallback((next: WorkoutSession | null) => {
    setSession(next);
    if (next) {
      saveActiveSession(next);
      syncRef.current(next);
    }
  }, []);

  const setSyncHandler = useCallback((fn: (s: WorkoutSession) => void) => {
    syncRef.current = fn;
  }, []);

  const start = useCallback(
    (day: CatalogDay) => {
      const next = buildSession(day);
      commit(next);
      return next;
    },
    [commit],
  );

  const updateSet = useCallback(
    (exIdx: number, setIdx: number, patch: Partial<SetLog>) => {
      setSession((prev) => {
        if (!prev) return prev;
        const exercises = prev.exercises.map((ex, i) => {
          if (i !== exIdx) return ex;
          const sets = ex.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s));
          return { ...ex, sets };
        });
        const next = { ...prev, exercises };
        saveActiveSession(next);
        syncRef.current(next);
        return next;
      });
    },
    [],
  );

  const addSet = useCallback((exIdx: number, setType: SetLog["setType"] = "normal") => {
    setSession((prev) => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((ex, i) => {
        if (i !== exIdx) return ex;
        const lastNormal = [...ex.sets].reverse().find((s) => s.setType === "normal");
        const newSet: SetLog = {
          setNumber: ex.sets.length + 1,
          setType,
          targetReps: lastNormal?.targetReps,
          reps: 0,
          weight: setType === "warmup" ? 0 : (lastNormal?.weight ?? 0),
          completed: false,
          restSeconds: ex.defaultRestSeconds,
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      });
      const next = { ...prev, exercises };
      saveActiveSession(next);
      syncRef.current(next);
      return next;
    });
  }, []);

  const removeSet = useCallback((exIdx: number, setIdx: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((ex, i) => {
        if (i !== exIdx) return ex;
        const sets = ex.sets
          .filter((_, j) => j !== setIdx)
          .map((s, k) => ({ ...s, setNumber: k + 1 }));
        return { ...ex, sets };
      });
      const next = { ...prev, exercises };
      saveActiveSession(next);
      syncRef.current(next);
      return next;
    });
  }, []);

  const setExerciseNotes = useCallback((exIdx: number, notes: string) => {
    setSession((prev) => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((ex, i) => (i === exIdx ? { ...ex, notes } : ex));
      const next = { ...prev, exercises };
      saveActiveSession(next);
      return next;
    });
  }, []);

  const setActiveExercise = useCallback((idx: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, activeExerciseIndex: idx };
      saveActiveSession(next);
      return next;
    });
  }, []);

  const pause = useCallback(() => {
    setSession((prev) => {
      if (!prev || prev.pausedAt) return prev;
      const next = { ...prev, pausedAt: new Date().toISOString() };
      saveActiveSession(next);
      return next;
    });
  }, []);

  const resume = useCallback(() => {
    setSession((prev) => {
      if (!prev || !prev.pausedAt) return prev;
      const pausedMs = Date.now() - new Date(prev.pausedAt).getTime();
      const next = {
        ...prev,
        pausedAt: undefined,
        pausedAccumMs: prev.pausedAccumMs + pausedMs,
      };
      saveActiveSession(next);
      return next;
    });
  }, []);

  const finish = useCallback((): { session: WorkoutSession; newPRs: string[] } | null => {
    const prev = loadActiveSession();
    if (!prev) return null;

    const now = Date.now();
    const ended: WorkoutSession = {
      ...prev,
      endedAt: new Date(now).toISOString(),
      pausedAt: undefined,
      status: "completed",
    };
    const totals = computeTotals(ended, now);
    const newPRs = updateLocalPRs(ended);

    pushHistory({
      clientId: ended.clientId,
      dayLabel: ended.dayLabel,
      date: ended.date,
      startedAt: ended.startedAt,
      endedAt: ended.endedAt as string,
      ...totals,
    });

    archiveCompletedSession(ended, totals);

    try {
      for (const ex of ended.exercises) {
        const anyDone = ex.sets.some((s) => s.completed);
        if (anyDone) {
          coreStore.saveGymLog(ended.date, ended.dayLabel, ex.name, true);
        }
      }
    } catch {
      //
    }

    clearActiveSession();
    setSession(null);
    syncRef.current(ended);

    return { session: ended, newPRs };
  }, []);

  const discard = useCallback(() => {
    clearActiveSession();
    setSession(null);
  }, []);

  return {
    session,
    hydrated,
    start,
    updateSet,
    addSet,
    removeSet,
    setExerciseNotes,
    setActiveExercise,
    pause,
    resume,
    finish,
    discard,
    setSyncHandler,
  };
}
