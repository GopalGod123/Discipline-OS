"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getArchivesForMonth,
  loadHistory,
  loadPRs,
  type LocalPR,
  type SessionArchive,
} from "../store/workoutStore";

export interface MonthSummary {
  workouts: number;
  totalVolume: number;
  totalSets: number;
  totalDuration: number;
  uniqueExercises: number;
}

function currentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function parseMonthKey(key: string): { year: number; month: number } {
  const [y, m] = key.split("-").map(Number);
  return { year: y, month: m };
}

export function useGymStats(initialMonth = currentMonthKey()) {
  const [month, setMonth] = useState(initialMonth);
  const [archives, setArchives] = useState<SessionArchive[]>([]);
  const [cloudOk, setCloudOk] = useState<boolean | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    const { year, month: mo } = parseMonthKey(month);
    setArchives(getArchivesForMonth(year, mo));
  }, [month, refreshKey]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/analytics?month=${month}`);
        const data = await res.json();
        if (!cancelled) setCloudOk(data.ok && !data.offline);
      } catch {
        if (!cancelled) setCloudOk(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [month, refreshKey]);

  const summary = useMemo((): MonthSummary => {
    const workouts = archives.length;
    let totalVolume = 0;
    let totalSets = 0;
    let totalDuration = 0;
    const exerciseIds = new Set<string>();

    for (const a of archives) {
      totalVolume += a.totalVolume;
      totalSets += a.completedSets;
      totalDuration += a.durationSeconds;
      for (const ex of a.exercises) {
        if (ex.completedSets > 0) exerciseIds.add(ex.exerciseId);
      }
    }

    return {
      workouts,
      totalVolume,
      totalSets,
      totalDuration,
      uniqueExercises: exerciseIds.size,
    };
  }, [archives]);

  const [allTimeWorkouts, setAllTimeWorkouts] = useState(0);
  const [prs, setPrs] = useState<LocalPR[]>([]);

  useEffect(() => {
    setAllTimeWorkouts(loadHistory().length);
    setPrs(Object.values(loadPRs()));
  }, [refreshKey]);

  return {
    month,
    setMonth,
    archives,
    summary,
    allTimeWorkouts,
    prs,
    cloudOk,
    refresh,
  };
}
