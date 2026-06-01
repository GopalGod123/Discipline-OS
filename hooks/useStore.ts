"use client";

import { useCallback, useEffect, useState } from "react";
import { store } from "@/lib/store";
import type { DayLog, GymLog } from "@/lib/types";

function emptyLog(date: string): DayLog {
  return { date, completed: {}, bloating: null, waterGlasses: 0 };
}

function emptyGym(date: string, dayLabel: string): GymLog {
  return { date, dayLabel, completed: {} };
}

export function useDayLog(date: string) {
  const [log, setLog] = useState<DayLog>(() => emptyLog(date));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLog(store.getDayLog(date));
    setReady(true);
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

  return { log, patchLog, toggleTask, ready };
}

export function useGymLog(date: string, dayLabel: string) {
  const [gymLog, setGymLog] = useState<GymLog>(() => emptyGym(date, dayLabel));

  useEffect(() => {
    const existing = store.getGymLog(date);
    setGymLog(existing ?? emptyGym(date, dayLabel));
  }, [date, dayLabel]);

  const toggleExercise = useCallback(
    (exerciseName: string) => {
      const current = store.getGymLog(date) ?? emptyGym(date, dayLabel);
      const newVal = !current.completed[exerciseName];
      const updated = store.saveGymLog(date, dayLabel, exerciseName, newVal);
      setGymLog(updated);
    },
    [date, dayLabel],
  );

  return { gymLog, toggleExercise };
}
