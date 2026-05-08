"use client";

import { useCallback, useEffect, useState } from "react";
import { store } from "@/lib/store";
import type { DayLog, GymLog } from "@/lib/types";

export function useDayLog(date: string) {
  const [log, setLog] = useState<DayLog>(() => store.getDayLog(date));

  useEffect(() => {
    setLog(store.getDayLog(date));
  }, [date]);

  const patchLog = useCallback(
    (patch: Partial<DayLog>) => {
      const updated = store.saveDayLog(date, patch);
      setLog(updated);
    },
    [date],
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      const current = store.getDayLog(date);
      const newVal = !current.completed[taskId];
      patchLog({ completed: { [taskId]: newVal } });
    },
    [date, patchLog],
  );

  return { log, patchLog, toggleTask };
}

export function useGymLog(date: string, dayLabel: string) {
  const [gymLog, setGymLog] = useState<GymLog>(
    () => store.getGymLog(date) ?? { date, dayLabel, completed: {} },
  );

  useEffect(() => {
    const existing = store.getGymLog(date);
    setGymLog(existing ?? { date, dayLabel, completed: {} });
  }, [date, dayLabel]);

  const toggleExercise = useCallback(
    (exerciseName: string) => {
      const current = store.getGymLog(date) ?? { date, dayLabel, completed: {} };
      const newVal = !current.completed[exerciseName];
      const updated = store.saveGymLog(date, dayLabel, exerciseName, newVal);
      setGymLog(updated);
    },
    [date, dayLabel],
  );

  return { gymLog, toggleExercise };
}
