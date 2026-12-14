import type { Unit } from "@/content/schema";
import type { UserProgress } from "@/types/progress";

export type LessonStatus = "locked" | "available" | "completed";

/** `ordered` must be in learning order. Lessons unlock one at a time. */
export function getLessonStatuses(ordered: Array<{ id: string }>, progress: UserProgress): Record<string, LessonStatus> {
  const statuses: Record<string, LessonStatus> = {};
  let open = true;
  for (const lesson of ordered) {
    if (progress.lessons[lesson.id] !== undefined) statuses[lesson.id] = "completed";
    else if (open) {
      statuses[lesson.id] = "available";
      open = false;
    } else statuses[lesson.id] = "locked";
  }
  return statuses;
}

/** The lesson "Continue learning" should open, or null when everything is complete. */
export function getNextLesson<T extends { id: string }>(ordered: T[], statuses: Record<string, LessonStatus>): T | null {
  return ordered.find((l) => statuses[l.id] === "available") ?? null;
}

export function getUnitProgress(unitLessons: Array<{ id: string }>, progress: UserProgress) {
  const completed = unitLessons.filter((l) => progress.lessons[l.id] !== undefined).length;
  const total = unitLessons.length;
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}

/** Group lessons (already in learning order) under their units, in unit order. */
export function groupLessonsByUnit<T extends { unitId: string }>(units: Unit[], lessons: T[]): Array<{ unit: Unit; lessons: T[] }> {
  return [...units]
    .sort((a, b) => a.order - b.order)
    .map((unit) => ({ unit, lessons: lessons.filter((l) => l.unitId === unit.id) }))
    .filter((g) => g.lessons.length > 0);
}
