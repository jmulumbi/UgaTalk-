import type { Achievement, Lesson } from "@/content/schema";
import type { LessonCompletionSummary, UserProgress } from "@/types/progress";
import { findNewAchievements } from "./achievements";
import { toDateKey } from "./dates";
import { registerActivity } from "./streak";
import { computeXpAward } from "./xp";

/**
 * Pure: apply a finished lesson run to the user's progress.
 * Replays still count as activity (streak, attempts, best score) but earn no repeat XP.
 */
export function applyLessonCompletion(
  progress: UserProgress,
  lesson: Lesson,
  correctExerciseIds: string[],
  achievements: Achievement[],
  now: Date,
): { progress: UserProgress; summary: LessonCompletionSummary } {
  const award = computeXpAward(lesson, correctExerciseIds, progress);
  const today = toDateKey(now);
  const previous = progress.lessons[lesson.id];
  const inLesson = new Set(lesson.exercises.map((e) => e.id));
  const correctCount = new Set(correctExerciseIds.filter((id) => inLesson.has(id))).size;
  const score = Math.round((correctCount / lesson.exercises.length) * 100);

  const updated: UserProgress = {
    ...progress,
    totalXp: progress.totalXp + award.total,
    completedExerciseIds: [...progress.completedExerciseIds, ...award.newExerciseIds],
    learnedVocabIds: award.firstCompletion ? [...new Set([...progress.learnedVocabIds, ...lesson.vocabIds])] : progress.learnedVocabIds,
    lessons: {
      ...progress.lessons,
      [lesson.id]: {
        completedAt: previous?.completedAt ?? now.toISOString(),
        lastCompletedAt: now.toISOString(),
        bestScore: Math.max(previous?.bestScore ?? 0, score),
        attempts: (previous?.attempts ?? 0) + 1,
      },
    },
    dailyXp: { ...progress.dailyXp, [today]: (progress.dailyXp[today] ?? 0) + award.total },
    streak: registerActivity(progress.streak, now),
  };

  const newAchievementIds = findNewAchievements(achievements, updated);
  updated.unlockedAchievementIds = [...progress.unlockedAchievementIds, ...newAchievementIds];

  return {
    progress: updated,
    summary: {
      lessonId: lesson.id,
      xpEarned: award.total,
      exerciseXp: award.exerciseXp,
      bonusXp: award.bonusXp,
      firstCompletion: award.firstCompletion,
      score,
      streak: updated.streak.current,
      newAchievementIds,
    },
  };
}
