import type { Exercise, Lesson, Unit, VocabItem } from "./schema";

/** Structural checks for any content source. Returns human-readable problems (empty = valid). */
export function validateContent(units: Unit[], lessons: Lesson[], vocab: VocabItem[]): string[] {
  const problems: string[] = [];
  const unitIds = new Set(units.map((u) => u.id));
  const vocabIds = new Set(vocab.map((v) => v.id));
  const seen = new Set<string>();
  const unique = (kind: string, id: string) => {
    const key = `${kind}:${id}`;
    if (seen.has(key)) problems.push(`Duplicate ${kind} id "${id}"`);
    seen.add(key);
  };

  vocab.forEach((v) => unique("vocab", v.id));
  units.forEach((u) => unique("unit", u.id));

  for (const lesson of lessons) {
    unique("lesson", lesson.id);
    if (!unitIds.has(lesson.unitId)) problems.push(`${lesson.id}: unknown unit "${lesson.unitId}"`);
    if (lesson.exercises.length === 0) problems.push(`${lesson.id}: has no exercises`);
    lesson.vocabIds.forEach((v) => vocabIds.has(v) || problems.push(`${lesson.id}: unknown vocab "${v}"`));
    for (const ex of lesson.exercises) {
      unique("exercise", ex.id);
      ex.vocabIds.forEach((v) => vocabIds.has(v) || problems.push(`${ex.id}: unknown vocab "${v}"`));
      problems.push(...validateExercise(ex));
    }
  }
  return problems;
}

function validateExercise(ex: Exercise): string[] {
  switch (ex.type) {
    case "multiple-choice":
    case "listening":
      return ex.choices.some((c) => c.id === ex.correctChoiceId) ? [] : [`${ex.id}: correct choice is not among choices`];
    case "matching":
      return ex.pairs.length < 2 ? [`${ex.id}: matching needs at least 2 pairs`] : [];
    case "sentence-build": {
      const ids = new Set(ex.wordBank.map((t) => t.id));
      return ex.correctOrder.every((id) => ids.has(id)) ? [] : [`${ex.id}: correctOrder references a missing tile`];
    }
  }
}
