/** Lesson run state. One attempt per exercise; XP is only committed when the lesson finishes. */
export type LessonPhase = "answering" | "feedback" | "complete";

export interface LessonState {
  index: number;
  phase: LessonPhase;
  /** Exercises answered correctly this run. */
  correctIds: string[];
  lastCorrect: boolean | null;
}

export type LessonAction =
  | { type: "answer"; exerciseId: string; correct: boolean }
  | { type: "next"; total: number }
  | { type: "restart" };

export function createLessonState(): LessonState {
  return { index: 0, phase: "answering", correctIds: [], lastCorrect: null };
}

export function lessonReducer(state: LessonState, action: LessonAction): LessonState {
  switch (action.type) {
    case "answer":
      if (state.phase !== "answering") return state;
      return {
        ...state,
        phase: "feedback",
        lastCorrect: action.correct,
        correctIds: action.correct ? [...new Set([...state.correctIds, action.exerciseId])] : state.correctIds,
      };
    case "next":
      if (state.phase !== "feedback") return state;
      return state.index + 1 >= action.total
        ? { ...state, phase: "complete" }
        : { ...state, index: state.index + 1, phase: "answering", lastCorrect: null };
    case "restart":
      return createLessonState();
  }
}

/** Exercises finished so far, for the progress bar. */
export function getAnsweredCount(state: LessonState, total: number): number {
  if (state.phase === "complete") return total;
  return state.index + (state.phase === "feedback" ? 1 : 0);
}
