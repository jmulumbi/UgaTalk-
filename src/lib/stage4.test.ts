import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { achievements } from "@/content/achievements";
import { lessons } from "@/content/lessons.placeholder";
import type { MatchingExercise, SentenceBuildExercise } from "@/content/schema";
import { getCorrectAnswerText, getMatchingRightOrder, isChoiceCorrect, isPairCorrect, isSentenceCorrect } from "./answers";
import { applyLessonCompletion } from "./completion";
import { createLessonState, getAnsweredCount, lessonReducer, type LessonState } from "./lesson-engine";
import { createDefaultProgress } from "./progress";

const lesson = lessons[0]!;
const now = new Date(2026, 11, 13, 12);

describe("answer checking", () => {
  it("every placeholder exercise has a solvable correct answer", () => {
    for (const l of lessons) {
      for (const ex of l.exercises) {
        if (ex.type === "multiple-choice" || ex.type === "listening") assert.ok(isChoiceCorrect(ex, ex.correctChoiceId));
        if (ex.type === "sentence-build") assert.ok(isSentenceCorrect(ex, ex.correctOrder));
        if (ex.type === "matching") assert.ok(ex.pairs.every((p) => isPairCorrect(p.id, p.id)));
        assert.ok(getCorrectAnswerText(ex).length > 0);
      }
    }
  });
  it("rejects wrong order, partial and distractor sentences", () => {
    const ex = lesson.exercises.find((e): e is SentenceBuildExercise => e.type === "sentence-build")!;
    assert.equal(isSentenceCorrect(ex, [...ex.correctOrder].reverse()), false);
    assert.equal(isSentenceCorrect(ex, ex.correctOrder.slice(0, 2)), false);
    assert.equal(isSentenceCorrect(ex, [...ex.correctOrder, "x"]), false);
  });
  it("shuffles the matching column away from the left order", () => {
    const ex = lesson.exercises.find((e): e is MatchingExercise => e.type === "matching")!;
    const right = getMatchingRightOrder(ex).map((p) => p.id);
    assert.notDeepEqual(right, ex.pairs.map((p) => p.id));
    assert.deepEqual([...right].sort(), ex.pairs.map((p) => p.id).sort());
  });
  it("rejects a wrong pairing", () => assert.equal(isPairCorrect("a", "b"), false));
});

describe("lesson engine", () => {
  const total = 3;
  const step = (s: LessonState, correct: boolean, id: string) => lessonReducer(lessonReducer(s, { type: "answer", exerciseId: id, correct }), { type: "next", total });

  it("moves answering -> feedback -> next -> complete", () => {
    let s = createLessonState();
    s = lessonReducer(s, { type: "answer", exerciseId: "a", correct: true });
    assert.equal(s.phase, "feedback");
    s = lessonReducer(s, { type: "next", total });
    assert.deepEqual([s.index, s.phase], [1, "answering"]);
    s = step(step(s, false, "b"), true, "c");
    assert.equal(s.phase, "complete");
    assert.deepEqual(s.correctIds, ["a", "c"]);
  });
  it("ignores a second answer while feedback is showing", () => {
    let s = lessonReducer(createLessonState(), { type: "answer", exerciseId: "a", correct: false });
    s = lessonReducer(s, { type: "answer", exerciseId: "a", correct: true });
    assert.deepEqual(s.correctIds, []);
  });
  it("ignores next before answering", () => assert.equal(lessonReducer(createLessonState(), { type: "next", total }).index, 0));
  it("reports progress for the bar", () => {
    let s = createLessonState();
    assert.equal(getAnsweredCount(s, total), 0);
    s = lessonReducer(s, { type: "answer", exerciseId: "a", correct: true });
    assert.equal(getAnsweredCount(s, total), 1);
  });
  it("restart returns to the start", () => {
    const s = lessonReducer(lessonReducer(createLessonState(), { type: "answer", exerciseId: "a", correct: true }), { type: "restart" });
    assert.deepEqual(s, createLessonState());
  });
  it("a perfect run then a replay pays XP once", () => {
    const all = lesson.exercises.map((e) => e.id);
    const first = applyLessonCompletion(createDefaultProgress(now), lesson, all, achievements, now);
    assert.equal(first.summary.xpEarned, 70);
    assert.equal(applyLessonCompletion(first.progress, lesson, all, achievements, now).summary.xpEarned, 0);
  });
  it("wrong answers earn no exercise XP but still complete the lesson", () => {
    const r = applyLessonCompletion(createDefaultProgress(now), lesson, [], achievements, now);
    assert.deepEqual([r.summary.exerciseXp, r.summary.bonusXp, r.summary.score], [0, 20, 0]);
  });
});
