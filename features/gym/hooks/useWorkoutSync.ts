"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WorkoutSession } from "../types";
import { computeTotals } from "../totals";

type SyncStatus = "idle" | "syncing" | "synced" | "error" | "offline";

/**
 * Background sync to MongoDB via /api/workout.
 * localStorage remains source of truth; cloud is best-effort.
 */
export function useWorkoutSync() {
  const [status, setStatus] = useState<SyncStatus>("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef(false);
  const pendingRef = useRef<WorkoutSession | null>(null);
  const flushRef = useRef<() => Promise<boolean>>(async () => false);

  const flush = useCallback(async (): Promise<boolean> => {
    const session = pendingRef.current;
    if (!session || inFlightRef.current) return false;
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setStatus("offline");
      return false;
    }

    inFlightRef.current = true;
    setStatus("syncing");

    const totals = computeTotals(session);
    const payload = {
      clientId: session.clientId,
      userId: session.userId,
      dayLabel: session.dayLabel,
      date: session.date,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      status: session.status,
      notes: session.notes,
      durationSeconds: totals.durationSeconds,
      totalVolume: totals.totalVolume,
      totalSets: totals.totalSets,
      completedSets: totals.completedSets,
      caloriesEstimate: totals.caloriesEstimate,
      exercises: session.exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        isCompound: ex.isCompound,
        defaultRestSeconds: ex.defaultRestSeconds,
        notes: ex.notes,
        supersetGroup: ex.supersetGroup,
        sets: ex.sets,
      })),
    };

    try {
      const res = await fetch("/api/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      });
      const ok = res.ok;
      setStatus(ok ? "synced" : "error");
      return ok;
    } catch {
      setStatus("offline");
      return false;
    } finally {
      inFlightRef.current = false;
      if (pendingRef.current && pendingRef.current.clientId !== session.clientId) {
        void flushRef.current();
      }
    }
  }, []);

  flushRef.current = flush;

  const scheduleFlush = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => void flushRef.current(), 1500);
  }, []);

  const queueSync = useCallback(
    (session: WorkoutSession) => {
      pendingRef.current = session;
      scheduleFlush();
    },
    [scheduleFlush],
  );

  const syncNow = useCallback(async (session: WorkoutSession): Promise<boolean> => {
    pendingRef.current = session;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    return flushRef.current();
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return { status, queueSync, syncNow };
}
