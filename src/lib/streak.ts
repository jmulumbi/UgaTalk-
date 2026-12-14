import type { StreakState } from "@/types/progress";
import { addDays, toDateKey } from "./dates";

/** Record learning activity today. Idempotent within a day. */
export function registerActivity(streak: StreakState, now: Date): StreakState {
  const today = toDateKey(now);
  if (streak.lastActiveDate === today) return streak;
  const continued = streak.lastActiveDate === toDateKey(addDays(now, -1));
  const current = continued ? streak.current + 1 : 1;
  return { current, longest: Math.max(streak.longest, current), lastActiveDate: today };
}

/** The streak to display: it lapses to 0 once a full day has been missed. */
export function getDisplayStreak(streak: StreakState, now: Date): number {
  const last = streak.lastActiveDate;
  if (!last) return 0;
  return last === toDateKey(now) || last === toDateKey(addDays(now, -1)) ? streak.current : 0;
}

/** True once the learner has finished a lesson today. Drives the daily challenge. */
export function hasPracticedToday(streak: StreakState, now: Date): boolean {
  return streak.lastActiveDate === toDateKey(now);
}
