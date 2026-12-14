export interface StreakState {
  current: number;
  longest: number;
  /** Local date key (YYYY-MM-DD) of the last learning activity. */
  lastActiveDate: string | null;
}

export interface LessonProgress {
  completedAt: string;
  lastCompletedAt: string;
  bestScore: number;
  attempts: number;
}

export interface UserProgress {
  version: 1;
  /** True while the streak and XP history come from the demo seed. */
  sampleData: boolean;
  totalXp: number;
  dailyGoalXp: number;
  /** Exercises that have already paid out XP. Never paid twice. */
  completedExerciseIds: string[];
  learnedVocabIds: string[];
  lessons: Record<string, LessonProgress>;
  /** XP earned per local date key. */
  dailyXp: Record<string, number>;
  streak: StreakState;
  unlockedAchievementIds: string[];
}

export interface LessonCompletionSummary {
  lessonId: string;
  xpEarned: number;
  exerciseXp: number;
  bonusXp: number;
  firstCompletion: boolean;
  /** Percentage of exercises answered correctly this run. */
  score: number;
  streak: number;
  newAchievementIds: string[];
}
