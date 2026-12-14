import type { Lesson } from "@/content/schema";
import type { UserProgress } from "@/types/progress";

export const XP_PER_EXERCISE = 10;
export const XP_LESSON_BONUS = 20;

export interface XpAward {
  exerciseXp: number;
  bonusXp: number;
  total: number;
  /** Exercises that pay out for the first time in this run. */
  newExerciseIds: string[];
  firstCompletion: boolean;
}

/**
 * XP rules:
 * - each exercise pays XP only the first time it is answered correctly, ever;
 * - the lesson bonus is paid only on the first completion of the lesson;
 * - replays pay 0.
 */
export function computeXpAward(lesson: Lesson, correctExerciseIds: string[], progress: UserProgress): XpAward {
  const inLesson = new Set(lesson.exercises.map((e) => e.id));
  const alreadyPaid = new Set(progress.completedExerciseIds);
  const newExerciseIds = [...new Set(correctExerciseIds)].filter((id) => inLesson.has(id) && !alreadyPaid.has(id));
  const firstCompletion = progress.lessons[lesson.id] === undefined;
  const exerciseXp = newExerciseIds.length * XP_PER_EXERCISE;
  const bonusXp = firstCompletion ? XP_LESSON_BONUS : 0;
  return { exerciseXp, bonusXp, total: exerciseXp + bonusXp, newExerciseIds, firstCompletion };
}
