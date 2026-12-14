"use client";

import { Flame, Star } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProgressGate } from "@/components/providers/ProgressGate";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { LessonSummary, Unit } from "@/content/schema";
import { toDateKey } from "@/lib/dates";
import { getLessonStatuses, getNextLesson } from "@/lib/path";
import { getDisplayStreak, hasPracticedToday } from "@/lib/streak";
import { getWeeklyXp } from "@/lib/weekly";
import { ContinueCard } from "./ContinueCard";
import { DailyChallengeCard } from "./DailyChallengeCard";
import { GoalRing } from "./GoalRing";
import { StatCard } from "./StatCard";
import { WeeklyChart } from "./WeeklyChart";

interface DashboardViewProps {
  lessons: LessonSummary[];
  units: Unit[];
}

export function DashboardView({ lessons, units }: DashboardViewProps) {
  return (
    <ProgressGate>
      {(progress, now) => {
        const statuses = getLessonStatuses(lessons, progress);
        const next = getNextLesson(lessons, statuses);
        const streak = getDisplayStreak(progress.streak, now);
        const practiced = hasPracticedToday(progress.streak, now);
        const xpToday = progress.dailyXp[toDateKey(now)] ?? 0;
        const goal = progress.dailyGoalXp;

        return (
          <>
            <PageHeader
              title="Welcome back"
              description={next ? "Pick up where you left off." : "You've finished the whole path. Nice work."}
              action={progress.sampleData ? <Badge tone="sample">Sample data</Badge> : undefined}
            />
            <div className="grid gap-4">
              <ContinueCard next={next} unitTitle={units.find((u) => u.id === next?.unitId)?.title} />
              <div className="grid grid-cols-2 gap-4">
                <StatCard icon={Star} value={progress.totalXp} label="Total XP" />
                <StatCard
                  icon={Flame}
                  value={streak}
                  label="Day streak"
                  hint={practiced ? "Safe for today" : streak > 0 ? "Learn today to keep it" : "Start a new streak"}
                  iconClass="bg-terracotta-soft text-terracotta-deep"
                />
              </div>
              <Card className="flex items-center gap-5">
                <GoalRing value={xpToday} goal={goal} />
                <div>
                  <h2 className="font-display text-xl font-bold text-forest">Daily goal</h2>
                  <p className="text-ink-soft">
                    {xpToday >= goal ? "Goal reached. Anything more is a bonus." : `Earn ${goal - xpToday} more XP to reach today's goal of ${goal}.`}
                  </p>
                </div>
              </Card>
              <WeeklyChart days={getWeeklyXp(progress, now)} goal={goal} />
              <DailyChallengeCard done={practiced} nextLessonId={next?.id ?? null} />
            </div>
          </>
        );
      }}
    </ProgressGate>
  );
}
