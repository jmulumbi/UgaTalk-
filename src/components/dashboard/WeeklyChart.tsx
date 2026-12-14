import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import type { WeeklyDay } from "@/lib/weekly";

export function WeeklyChart({ days, goal }: { days: WeeklyDay[]; goal: number }) {
  const max = Math.max(goal, ...days.map((d) => d.xp), 1);
  const total = days.reduce((sum, d) => sum + d.xp, 0);
  return (
    <Card>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold text-forest">This week</h2>
        <p className="text-sm text-ink-soft">{total} XP in 7 days</p>
      </div>
      <ol className="flex h-36 items-end gap-2">
        {days.map((day) => (
          <li key={day.dateKey} className="flex h-full flex-1 flex-col items-center justify-end gap-1" aria-label={`${day.label}: ${day.xp} XP${day.isToday ? " (today)" : ""}`}>
            <div className="flex w-full flex-1 items-end">
              <div
                aria-hidden
                className={cn("w-full rounded-t-lg transition-[height] duration-500", day.xp >= goal ? "bg-forest" : "bg-ochre", day.xp === 0 && "bg-cream-deep")}
                style={{ height: `${day.xp === 0 ? 6 : Math.max(10, (day.xp / max) * 100)}%` }}
              />
            </div>
            <span className={cn("text-xs", day.isToday ? "font-bold text-forest" : "text-ink-soft")}>{day.label}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-ink-soft">Green bars reached the daily goal of {goal} XP.</p>
    </Card>
  );
}
