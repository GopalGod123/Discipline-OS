"use client";

import { useEffect, useState } from "react";
import {
  requestPermission,
  scheduleReminders,
  clearAllReminders,
  isSupported,
  isGranted,
} from "@/lib/notifications";
import type { ScheduleBlock } from "@/lib/types";

export function useNotifications(blocks: ScheduleBlock[]) {
  const [permission, setPermission] = useState<"granted" | "denied" | "default" | "unsupported">(
    "default",
  );

  useEffect(() => {
    if (!isSupported()) {
      setPermission("unsupported");
      return;
    }
    try {
      setPermission(Notification.permission as "granted" | "denied" | "default");
    } catch {
      setPermission("unsupported");
    }
  }, []);

  useEffect(() => {
    if (!isGranted() || blocks.length === 0) return;
    scheduleReminders(blocks);
    return () => clearAllReminders();
  }, [blocks]);

  useEffect(() => {
    if (!isGranted()) return;

    const onVisChange = () => {
      if (document.visibilityState === "visible" && blocks.length > 0) {
        scheduleReminders(blocks);
      }
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, [blocks]);

  const requestPerm = async () => {
    const granted = await requestPermission();
    setPermission(granted ? "granted" : "denied");
    if (granted && blocks.length > 0) {
      scheduleReminders(blocks);
    }
  };

  return { permission, requestPermission: requestPerm };
}
