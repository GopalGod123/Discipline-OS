"use client";

import { useMemo } from "react";
import scheduleData from "@/data/schedule.json";
import type { ScheduleBlock } from "@/lib/types";

const allBlocks = scheduleData as ScheduleBlock[];

export function useTodaySchedule(day?: number): ScheduleBlock[] {
  const dayOfWeek = day ?? new Date().getDay();

  return useMemo(() => {
    return allBlocks
      .filter((b) => !b.days || b.days.includes(dayOfWeek))
      .sort((a, b) => {
        const [ah, am] = a.time.split(":").map(Number);
        const [bh, bm] = b.time.split(":").map(Number);
        return ah * 60 + am - (bh * 60 + bm);
      });
  }, [dayOfWeek]);
}
