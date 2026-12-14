import type { LessonProgress, StreakState, UserProgress } from "@/types/progress";
import { addDays, toDateKey } from "./dates";

export const PROGRESS_VERSION = 1;
export const DEFAULT_DAILY_GOAL_XP = 50;

/** Demo seed: a 4-day streak with sample XP so the dashboard has something to show. */
export function createDefaultProgress(now: Date): UserProgress {
  const sampleXp = [30, 45, 20, 50]; // oldest to yesterday
  const dailyXp: Record<string, number> = {};
  sampleXp.forEach((xp, i) => {
    dailyXp[toDateKey(addDays(now, i - sampleXp.length))] = xp;
  });
  return {
    version: PROGRESS_VERSION,
    sampleData: true,
    totalXp: sampleXp.reduce((a, b) => a + b, 0),
    dailyGoalXp: DEFAULT_DAILY_GOAL_XP,
    completedExerciseIds: [],
    learnedVocabIds: [],
    lessons: {},
    dailyXp,
    streak: { current: 4, longest: 4, lastActiveDate: toDateKey(addDays(now, -1)) },
    unlockedAchievementIds: [],
  };
}

export interface ProgressStats {
  totalXp: number;
  lessonsCompleted: number;
  wordsLearned: number;
  longestStreak: number;
}

export function getStats(progress: UserProgress): ProgressStats {
  return {
    totalXp: progress.totalXp,
    lessonsCompleted: Object.keys(progress.lessons).length,
    wordsLearned: progress.learnedVocabIds.length,
    longestStreak: progress.streak.longest,
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

function parseLessons(raw: unknown): Record<string, LessonProgress> | null {
  if (!isRecord(raw)) return null;
  const out: Record<string, LessonProgress> = {};
  for (const [id, v] of Object.entries(raw)) {
    if (!isRecord(v) || typeof v.completedAt !== "string" || typeof v.lastCompletedAt !== "string" || !isCount(v.bestScore) || !isCount(v.attempts)) return null;
    out[id] = { completedAt: v.completedAt, lastCompletedAt: v.lastCompletedAt, bestScore: v.bestScore, attempts: v.attempts };
  }
  return out;
}

function parseDailyXp(raw: unknown): Record<string, number> | null {
  if (!isRecord(raw)) return null;
  const out: Record<string, number> = {};
  for (const [day, xp] of Object.entries(raw)) {
    if (!isCount(xp)) return null;
    out[day] = xp;
  }
  return out;
}

function parseStreak(raw: unknown): StreakState | null {
  if (!isRecord(raw) || !isCount(raw.current) || !isCount(raw.longest)) return null;
  if (raw.lastActiveDate !== null && typeof raw.lastActiveDate !== "string") return null;
  return { current: raw.current, longest: raw.longest, lastActiveDate: raw.lastActiveDate };
}

/** Validate untrusted stored data. Returns null when it is corrupt or from another version. */
export function parseProgress(raw: unknown): UserProgress | null {
  if (!isRecord(raw) || raw.version !== PROGRESS_VERSION) return null;
  const lessons = parseLessons(raw.lessons);
  const dailyXp = parseDailyXp(raw.dailyXp);
  const streak = parseStreak(raw.streak);
  if (!lessons || !dailyXp || !streak) return null;
  if (!isCount(raw.totalXp) || !isCount(raw.dailyGoalXp) || raw.dailyGoalXp === 0) return null;
  if (!isStringArray(raw.completedExerciseIds) || !isStringArray(raw.learnedVocabIds) || !isStringArray(raw.unlockedAchievementIds)) return null;
  return {
    version: PROGRESS_VERSION,
    sampleData: raw.sampleData === true,
    totalXp: raw.totalXp,
    dailyGoalXp: raw.dailyGoalXp,
    completedExerciseIds: raw.completedExerciseIds,
    learnedVocabIds: raw.learnedVocabIds,
    lessons,
    dailyXp,
    streak,
    unlockedAchievementIds: raw.unlockedAchievementIds,
  };
}
