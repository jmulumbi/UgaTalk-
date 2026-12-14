/**
 * Content schema. Every learning-content shape lives here so a verified dataset
 * (JSON, CMS or Supabase rows) only has to produce these types.
 * `verified: false` marks placeholder content; the UI shows a "Sample content" badge for it.
 */

export interface AudioRef {
  /** URL or path of the recording; null until audio exists. */
  src: string | null;
  status: "missing" | "recorded";
  speaker?: string;
}

export interface VocabItem {
  id: string;
  luganda: string;
  english: string;
  partOfSpeech?: string;
  audio: AudioRef;
  verified: boolean;
}

interface ExerciseBase {
  id: string;
  prompt: string;
  /** Vocabulary this exercise practises. */
  vocabIds: string[];
  verified: boolean;
}

export interface Choice {
  id: string;
  text: string;
}

export interface MultipleChoiceExercise extends ExerciseBase {
  type: "multiple-choice";
  choices: Choice[];
  correctChoiceId: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchingExercise extends ExerciseBase {
  type: "matching";
  pairs: MatchingPair[];
}

export interface SentenceBuildExercise extends ExerciseBase {
  type: "sentence-build";
  /** English hint shown above the word bank. */
  hint?: string;
  /** Tiles in the order they are displayed; may include distractors. */
  wordBank: Choice[];
  /** Tile ids in the correct order. */
  correctOrder: string[];
}

export interface ListeningExercise extends ExerciseBase {
  type: "listening";
  audio: AudioRef;
  /** Shown only while audio is missing, so placeholder lessons stay usable. */
  transcript?: string;
  choices: Choice[];
  correctChoiceId: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | MatchingExercise
  | SentenceBuildExercise
  | ListeningExercise;

export type ExerciseType = Exercise["type"];

export type UnitAccent = "forest" | "ochre" | "terracotta";

export interface Unit {
  id: string;
  order: number;
  title: string;
  description: string;
  accent: UnitAccent;
  verified: boolean;
}

export interface Lesson {
  id: string;
  unitId: string;
  /** Position within the unit, starting at 1. */
  order: number;
  title: string;
  description: string;
  estimatedMinutes: number;
  /** Words introduced by this lesson; counted as "learned" on first completion. */
  vocabIds: string[];
  exercises: Exercise[];
  verified: boolean;
}

/** Lesson without its exercises: cheap to send to client components. */
export interface LessonSummary {
  id: string;
  unitId: string;
  order: number;
  title: string;
  description: string;
  estimatedMinutes: number;
  vocabIds: string[];
  exerciseCount: number;
  verified: boolean;
}

export type AchievementIcon = "Sparkles" | "Flame" | "Star" | "BookOpen" | "Trophy" | "Award";

export type AchievementCondition =
  | { kind: "lessons-completed"; count: number }
  | { kind: "total-xp"; amount: number }
  | { kind: "streak"; days: number }
  | { kind: "words-learned"; count: number };

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: AchievementIcon;
  condition: AchievementCondition;
}

/** Tutor content: swapped for a real AI backend later (see lib/tutor-service.ts). */
export interface SuggestedQuestion {
  id: string;
  text: string;
}

export interface MockTutorReply {
  id: string;
  keywords: string[];
  text: string;
}

export interface TutorContent {
  greeting: string;
  suggestedQuestions: SuggestedQuestion[];
  replies: MockTutorReply[];
  fallbackReply: string;
}

export interface TutorMessage {
  id: string;
  role: "user" | "tutor";
  text: string;
  createdAt: string;
}
