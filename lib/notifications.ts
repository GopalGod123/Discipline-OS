import type { ScheduleBlock } from "./types";

export async function requestPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export function isSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function isGranted(): boolean {
  if (!isSupported()) return false;
  try {
    return Notification.permission === "granted";
  } catch {
    return false;
  }
}

export function showNotification(title: string, body: string): void {
  if (!isGranted()) return;
  try {
    new Notification(title, {
      body,
      icon: "/icons/icon.svg",
      badge: "/icons/icon.svg",
      tag: title,
    });
  } catch {
    // Fallback for contexts where Notification constructor is blocked
    navigator.serviceWorker?.ready.then((reg) => {
      reg.showNotification(title, { body, icon: "/icons/icon.svg", tag: title });
    });
  }
}

interface ScheduledTimer {
  id: ReturnType<typeof setTimeout>;
  blockId: string;
}

let activeTimers: ScheduledTimer[] = [];

export function clearAllReminders(): void {
  activeTimers.forEach((t) => clearTimeout(t.id));
  activeTimers = [];
}

export function scheduleReminders(
  blocks: ScheduleBlock[],
  minutesBefore = 10,
): void {
  clearAllReminders();

  if (!isGranted()) return;

  const now = Date.now();

  for (const block of blocks) {
    const [h, m] = block.time.split(":").map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);

    const reminderTime = target.getTime() - minutesBefore * 60 * 1000;
    const delay = reminderTime - now;

    if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
      const timerId = setTimeout(() => {
        showNotification(
          block.title,
          `Starting in ${minutesBefore} minutes`,
        );
      }, delay);
      activeTimers.push({ id: timerId, blockId: block.id });
    }
  }
}
