import type { Exercise, ListeningExercise, MatchingExercise, MatchingPair, MultipleChoiceExercise, SentenceBuildExercise } from "@/content/schema";

/** Pure answer checking, kept separate from the exercise components. */

export function isChoiceCorrect(exercise: MultipleChoiceExercise | ListeningExercise, choiceId: string): boolean {
  return exercise.correctChoiceId === choiceId;
}

/** Left and right tiles share the pair id, so a pairing is right when the ids match. */
export function isPairCorrect(leftId: string, rightId: string): boolean {
  return leftId === rightId;
}

export function isSentenceCorrect(exercise: SentenceBuildExercise, selectedIds: string[]): boolean {
  return exercise.correctOrder.length === selectedIds.length && exercise.correctOrder.every((id, i) => id === selectedIds[i]);
}

/** Right-hand matching column: deterministic, and never the same order as the left. */
export function getMatchingRightOrder(exercise: MatchingExercise): MatchingPair[] {
  const { pairs } = exercise;
  return pairs.map((_, i) => pairs[(i + 1) % pairs.length] as MatchingPair);
}

/** Plain-text correct answer shown in feedback after a wrong attempt. */
export function getCorrectAnswerText(exercise: Exercise): string {
  switch (exercise.type) {
    case "multiple-choice":
    case "listening":
      return exercise.choices.find((c) => c.id === exercise.correctChoiceId)?.text ?? "";
    case "matching":
      return exercise.pairs.map((p) => `${p.left} = ${p.right}`).join(", ");
    case "sentence-build":
      return exercise.correctOrder.map((id) => exercise.wordBank.find((t) => t.id === id)?.text ?? "").join(" ");
  }
}
