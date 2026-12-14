import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { lessons } from "@/content/lessons.placeholder";
import { units } from "@/content/units.placeholder";
import { LocalContentRepository } from "@/content/repository";
import { achievements } from "@/content/achievements";
import { tutorContent } from "@/content/tutor.placeholder";
import { vocab } from "@/content/vocab.placeholder";
import { getUnitProgress, groupLessonsByUnit } from "./path";
import { createDefaultProgress } from "./progress";
import { hasPracticedToday } from "./streak";
import { getWeeklyXp } from "./weekly";

const now = new Date(2026, 11, 13, 12);

describe("stage 3 helpers", () => {
  it("weekly XP covers 7 days ending today with the seeded sample data", () => {
    const week = getWeeklyXp(createDefaultProgress(now), now);
    assert.equal(week.length, 7);
    assert.equal(week[6]!.isToday, true);
    assert.deepEqual(week.map((d) => d.xp), [0, 0, 30, 45, 20, 50, 0]);
    assert.equal(week.reduce((s, d) => s + d.xp, 0), 145);
  });
  it("groups lessons into 4 units in order", () => {
    const groups = groupLessonsByUnit(units, lessons);
    assert.deepEqual(groups.map((g) => g.lessons.length), [3, 2, 3, 2]);
  });
  it("computes unit progress", () => {
    const p = createDefaultProgress(now);
    p.lessons["lesson-01"] = { completedAt: "x", lastCompletedAt: "x", bestScore: 100, attempts: 1 };
    assert.deepEqual(getUnitProgress(lessons.slice(0, 3), p), { completed: 1, total: 3, percent: 33 });
  });
  it("detects practice today from the streak", () => {
    const p = createDefaultProgress(now);
    assert.equal(hasPracticedToday(p.streak, now), false);
    assert.equal(hasPracticedToday({ ...p.streak, lastActiveDate: "2026-12-13" }, now), true);
  });
  it("summaries drop exercise bodies but keep a count", async () => {
    const repo = new LocalContentRepository({ units, lessons, vocab, achievements, tutor: tutorContent });
    const [first] = await repo.getLessonSummaries();
    assert.equal(first!.exerciseCount, 5);
    assert.equal("exercises" in first!, false);
  });
});
