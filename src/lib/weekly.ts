import type { UserProgress } from "@/types/progress";
import { lastNDateKeys, toDateKey } from "./dates";

export interface WeeklyDay {
  dateKey: string;
  label: string;
  xp: number;
  isToday: boolean;
}

/** XP for the last 7 days, oldest first, ending today. */
export function getWeeklyXp(progress: UserProgress, now: Date): WeeklyDay[] {
  const today = toDateKey(now);
  return lastNDateKeys(7, now).map((dateKey) => {
    const [y = 0, m = 1, d = 1] = dateKey.split("-").map(Number);
    return {
      dateKey,
      label: new Date(y, m - 1, d).toLocaleDateString("en", { weekday: "short" }),
      xp: progress.dailyXp[dateKey] ?? 0,
      isToday: dateKey === today,
    };
  });
}
