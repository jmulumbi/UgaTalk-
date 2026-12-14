"use client";

import { BookOpen, Flame, GraduationCap, Star } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProgressGate } from "@/components/providers/ProgressGate";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Achievement, LessonSummary, Unit } from "@/content/schema";
import { getUnitProgress, groupLessonsByUnit } from "@/lib/path";
import { getStats } from "@/lib/progress";
import { getDisplayStreak } from "@/lib/streak";
import { AchievementList } from "./AchievementList";
import { ResetDemo } from "./ResetDemo";

interface ProfileViewProps {
  units: Unit[];
  lessons: LessonSummary[];
  achievements: Achievement[];
}

export function ProfileView({ units, lessons, achievements }: ProfileViewProps) {
  return (
    <ProgressGate>
      {(progress, now) => {
        const stats = getStats(progress);
        const streak = getDisplayStreak(progress.streak, now);
        return (
          <>
            <PageHeader title="Profile" description="Your progress on this device." action={progress.sampleData ? <Badge tone="sample">Sample data</Badge> : undefined} />
            <div className="grid gap-6">
              <div className="grid grid-cols-2 gap-4">
                <StatCard icon={Star} value={stats.totalXp} label="Total XP" />
                <StatCard icon={Flame} value={streak} label="Current streak" hint={`Longest: ${stats.longestStreak}`} iconClass="bg-terracotta-soft text-terracotta-deep" />
                <StatCard icon={GraduationCap} value={`${stats.lessonsCompleted}/${lessons.length}`} label="Lessons completed" iconClass="bg-forest-soft text-forest" />
                <StatCard icon={BookOpen} value={stats.wordsLearned} label="Words learned" iconClass="bg-forest-soft text-forest" />
              </div>
              <section aria-labelledby="learning-progress-heading">
                <h2 id="learning-progress-heading" className="mb-3 font-display text-xl font-bold text-forest">Learning progress</h2>
                <Card className="grid gap-4">
                  {groupLessonsByUnit(units, lessons).map(({ unit, lessons: unitLessons }) => {
                    const p = getUnitProgress(unitLessons, progress);
                    return (
                      <div key={unit.id}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="font-semibold text-ink">{unit.title}</span>
                          <span className="text-ink-soft">{p.completed} of {p.total} lessons</span>
                        </div>
                        <ProgressBar label={`${unit.title} progress`} value={p.completed} max={p.total} tone="forest" />
                      </div>
                    );
                  })}
                </Card>
              </section>
              <AchievementList achievements={achievements} unlockedIds={progress.unlockedAchievementIds} />
              <ResetDemo />
            </div>
          </>
        );
      }}
    </ProgressGate>
  );
}
