import { LessonNode } from "./LessonNode";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { LessonSummary, Unit, UnitAccent } from "@/content/schema";
import type { LessonStatus } from "@/lib/path";
import type { UserProgress } from "@/types/progress";

const header: Record<UnitAccent, { band: string; bar: "forest" | "ochre" }> = {
  forest: { band: "bg-forest text-cream", bar: "ochre" },
  ochre: { band: "bg-ochre text-forest-deep", bar: "forest" },
  terracotta: { band: "bg-terracotta-deep text-white", bar: "ochre" },
};

interface UnitSectionProps {
  unit: Unit;
  lessons: LessonSummary[];
  statuses: Record<string, LessonStatus>;
  progress: UserProgress;
}

export function UnitSection({ unit, lessons, statuses, progress }: UnitSectionProps) {
  const done = lessons.filter((l) => statuses[l.id] === "completed").length;
  const style = header[unit.accent];
  return (
    <section aria-labelledby={`unit-${unit.id}`} className="mb-8">
      <div className={`mb-4 rounded-3xl p-5 ${style.band}`}>
        <h2 id={`unit-${unit.id}`} className="font-display text-2xl font-extrabold">Unit {unit.order}: {unit.title}</h2>
        <p className="mb-3 opacity-90">{unit.description}</p>
        <ProgressBar label={`${unit.title} progress`} value={done} max={lessons.length} tone={style.bar} />
        <p className="mt-1 text-sm font-semibold">{done} of {lessons.length} lessons complete</p>
      </div>
      <ol>
        {lessons.map((lesson, i) => (
          <LessonNode key={lesson.id} lesson={lesson} status={statuses[lesson.id] ?? "locked"} bestScore={progress.lessons[lesson.id]?.bestScore} isLast={i === lessons.length - 1} />
        ))}
      </ol>
    </section>
  );
}
