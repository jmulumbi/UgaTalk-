import type { Achievement } from "@/content/schema";
import type { UserProgress } from "@/types/progress";
import { getStats } from "./progress";

export function isAchievementMet(achievement: Achievement, progress: UserProgress): boolean {
  const stats = getStats(progress);
  const c = achievement.condition;
  switch (c.kind) {
    case "lessons-completed": return stats.lessonsCompleted >= c.count;
    case "total-xp": return stats.totalXp >= c.amount;
    case "streak": return stats.longestStreak >= c.days;
    case "words-learned": return stats.wordsLearned >= c.count;
  }
}

/** Ids of achievements met but not yet unlocked. */
export function findNewAchievements(achievements: Achievement[], progress: UserProgress): string[] {
  const unlocked = new Set(progress.unlockedAchievementIds);
  return achievements.filter((a) => !unlocked.has(a.id) && isAchievementMet(a, progress)).map((a) => a.id);
}
