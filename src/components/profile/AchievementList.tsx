import { Lock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { Achievement } from "@/content/schema";
import { cn } from "@/lib/cn";
import { ACHIEVEMENT_ICONS } from "./achievement-icons";

export function AchievementList({ achievements, unlockedIds }: { achievements: Achievement[]; unlockedIds: string[] }) {
  const unlocked = new Set(unlockedIds);
  return (
    <section aria-labelledby="achievements-heading">
      <h2 id="achievements-heading" className="mb-3 font-display text-xl font-bold text-forest">
        Achievements <span className="text-base font-semibold text-ink-soft">({unlockedIds.length} of {achievements.length})</span>
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {achievements.map((a) => {
          const isUnlocked = unlocked.has(a.id);
          const Icon = isUnlocked ? ACHIEVEMENT_ICONS[a.icon] : Lock;
          return (
            <li key={a.id}>
              <Card tone={isUnlocked ? "ochre" : "paper"} className={cn("flex items-center gap-3 p-4", !isUnlocked && "opacity-70")}>
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", isUnlocked ? "bg-ochre text-forest-deep" : "bg-cream-deep text-ink-soft")}>
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <p className="font-display font-bold text-forest">{a.title}<span className="sr-only">{isUnlocked ? " (unlocked)" : " (locked)"}</span></p>
                  <p className="text-sm text-ink-soft">{a.description}</p>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
