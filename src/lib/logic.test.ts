import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { achievements } from "@/content/achievements";
import { lessons } from "@/content/lessons.placeholder";
import { units } from "@/content/units.placeholder";
import { vocab } from "@/content/vocab.placeholder";
import { validateContent } from "@/content/validate";
import { applyLessonCompletion } from "./completion";
import { getLessonStatuses, getNextLesson } from "./path";
import { createDefaultProgress, parseProgress } from "./progress";
import { LocalStorageProgressStore, STORAGE_KEY } from "./progress-store";
import { getDisplayStreak, registerActivity } from "./streak";
import { XP_LESSON_BONUS, XP_PER_EXERCISE } from "./xp";

const day = (d: number) => new Date(2026, 11, d, 12);
const lesson1 = lessons[0]!;
const allCorrect = lesson1.exercises.map((e) => e.id);
const fresh = () => createDefaultProgress(day(13));
const run = (p = fresh(), ids = allCorrect, when = day(13), l = lesson1) => applyLessonCompletion(p, l, ids, achievements, when);

describe("placeholder content", () => {
  it("is structurally valid", () => assert.deepEqual(validateContent(units, lessons, vocab), []));
  it("has 10 lessons, all marked unverified", () => {
    assert.equal(lessons.length, 10);
    assert.ok(lessons.every((l) => !l.verified && l.exercises.every((e) => !e.verified)));
  });
  it("catches a broken reference", () => {
    const broken = [{ ...lesson1, unitId: "nope" }];
    assert.match(validateContent(units, broken, vocab)[0]!, /unknown unit/);
  });
});

describe("XP rules", () => {
  it("pays per exercise plus a first-completion bonus", () => {
    const { summary } = run();
    assert.equal(summary.xpEarned, allCorrect.length * XP_PER_EXERCISE + XP_LESSON_BONUS);
  });
  it("pays nothing on replay", () => {
    const first = run();
    const replay = run(first.progress, allCorrect, day(13));
    assert.equal(replay.summary.xpEarned, 0);
    assert.equal(replay.progress.totalXp, first.progress.totalXp);
    assert.equal(replay.progress.lessons[lesson1.id]!.attempts, 2);
  });
  it("pays only for newly correct exercises on a later run", () => {
    const first = run(fresh(), allCorrect.slice(0, 2));
    assert.equal(first.summary.exerciseXp, 2 * XP_PER_EXERCISE);
    const second = run(first.progress, allCorrect);
    assert.equal(second.summary.exerciseXp, 3 * XP_PER_EXERCISE);
    assert.equal(second.summary.bonusXp, 0);
  });
  it("ignores duplicate and foreign exercise ids", () => {
    const { summary } = run(fresh(), [allCorrect[0]!, allCorrect[0]!, "not-in-lesson"]);
    assert.equal(summary.exerciseXp, XP_PER_EXERCISE);
  });
  it("does not mutate the input progress", () => {
    const before = fresh();
    const snapshot = JSON.stringify(before);
    run(before);
    assert.equal(JSON.stringify(before), snapshot);
  });
  it("counts words learned once", () => {
    const first = run();
    assert.equal(first.progress.learnedVocabIds.length, lesson1.vocabIds.length);
    assert.equal(run(first.progress).progress.learnedVocabIds.length, lesson1.vocabIds.length);
  });
  it("unlocks achievements once", () => {
    const first = run();
    assert.ok(first.summary.newAchievementIds.includes("first-lesson"));
    assert.deepEqual(run(first.progress).summary.newAchievementIds, []);
  });
});

describe("streak", () => {
  const s = { current: 4, longest: 4, lastActiveDate: "2026-12-12" };
  it("extends on consecutive days", () => assert.equal(registerActivity(s, day(13)).current, 5));
  it("is idempotent within a day", () => assert.equal(registerActivity(registerActivity(s, day(13)), day(13)).current, 5));
  it("resets after a missed day but keeps the longest", () => {
    const r = registerActivity(s, day(15));
    assert.deepEqual([r.current, r.longest], [1, 4]);
  });
  it("lapses for display after a missed day", () => {
    assert.equal(getDisplayStreak(s, day(13)), 4);
    assert.equal(getDisplayStreak(s, day(15)), 0);
  });
});

describe("learning path", () => {
  it("unlocks lessons one at a time", () => {
    const p = fresh();
    let statuses = getLessonStatuses(lessons, p);
    assert.equal(statuses["lesson-01"], "available");
    assert.equal(statuses["lesson-02"], "locked");
    const done = run(p).progress;
    statuses = getLessonStatuses(lessons, done);
    assert.deepEqual([statuses["lesson-01"], statuses["lesson-02"], statuses["lesson-03"]], ["completed", "available", "locked"]);
    assert.equal(getNextLesson(lessons, statuses)?.id, "lesson-02");
  });
});

describe("persistence", () => {
  const memory = (initial?: string) => {
    let value = initial ?? null;
    return { getItem: () => value, setItem: (_: string, v: string) => void (value = v), removeItem: () => void (value = null) };
  };
  it("round-trips progress", async () => {
    const store = new LocalStorageProgressStore(memory());
    const saved = run().progress;
    await store.save(saved);
    assert.deepEqual(await store.load(), saved);
  });
  it("falls back to defaults on corrupt JSON", async () => {
    const loaded = await new LocalStorageProgressStore(memory("{not json")).load();
    assert.equal(loaded.sampleData, true);
  });
  it("rejects wrong versions and malformed shapes", () => {
    assert.equal(parseProgress({ ...fresh(), version: 2 }), null);
    assert.equal(parseProgress({ ...fresh(), totalXp: "lots" }), null);
    assert.equal(parseProgress({ ...fresh(), lessons: { a: { nope: 1 } } }), null);
    assert.equal(parseProgress(null), null);
  });
  it("uses a versioned key", () => assert.equal(STORAGE_KEY, "ugatalk:progress:v1"));
});
