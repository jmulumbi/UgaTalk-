"use client";

import { Route } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProgressGate } from "@/components/providers/ProgressGate";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { LessonSummary, Unit } from "@/content/schema";
import { getLessonStatuses, groupLessonsByUnit } from "@/lib/path";
import { UnitSection } from "./UnitSection";

export function PathView({ units, lessons }: { units: Unit[]; lessons: LessonSummary[] }) {
  if (lessons.length === 0) {
    return <EmptyState icon={Route} title="No lessons yet" description="Lessons will appear here once content is added." />;
  }
  const groups = groupLessonsByUnit(units, lessons);
  return (
    <ProgressGate>
      {(progress) => {
        const statuses = getLessonStatuses(lessons, progress);
        const done = lessons.filter((l) => statuses[l.id] === "completed").length;
        return (
          <>
            <PageHeader title="Learning path" description="Beginner path. Finish each lesson to unlock the next." action={progress.sampleData ? <Badge tone="sample">Sample data</Badge> : undefined} />
            <Card className="mb-6">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="font-display text-lg font-bold text-forest">Path progress</h2>
                <p className="text-sm font-semibold text-ink-soft">{done} of {lessons.length} lessons</p>
              </div>
              <ProgressBar label="Overall path progress" value={done} max={lessons.length} />
            </Card>
            {groups.map(({ unit, lessons: unitLessons }) => (
              <UnitSection key={unit.id} unit={unit} lessons={unitLessons} statuses={statuses} progress={progress} />
            ))}
          </>
        );
      }}
    </ProgressGate>
  );
}
