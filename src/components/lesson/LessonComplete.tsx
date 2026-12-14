import { Flame, Sparkles, Star, Trophy } from "lucide-react";
import { Mascot } from "@/components/brand/Mascot";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Achievement } from "@/content/schema";
import type { LessonCompletionSummary } from "@/types/progress";

interface LessonCompleteProps {
  summary: LessonCompletionSummary;
  achievements: Achievement[];
  nextLessonId: string | null;
  onReplay: () => void;
}

export function LessonComplete({ summary, achievements, nextLessonId, onReplay }: LessonCompleteProps) {
  const unlocked = achievements.filter((a) => summary.newAchievementIds.includes(a.id));
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 py-8 text-center">
      <Mascot className="size-32" />
      <div>
        <h1 className="font-display text-3xl font-extrabold text-forest">Lesson complete</h1>
        <p className="text-ink-soft">You answered {summary.score}% correctly.</p>
      </div>
      <Card tone="ochre" className="w-full max-w-sm">
        <p className="flex items-center justify-center gap-2 font-display text-4xl font-extrabold text-forest">
          <Star aria-hidden className="size-8 text-ochre-deep" />+{summary.xpEarned} XP
        </p>
        {summary.xpEarned > 0 ? (
          <p className="mt-1 text-sm text-ink-soft">
            {summary.exerciseXp} from exercises{summary.bonusXp > 0 && `, ${summary.bonusXp} lesson bonus`}
          </p>
        ) : (
          <p className="mt-1 text-sm text-ink-soft">No new XP. You&apos;ve already earned it for these exercises.</p>
        )}
        <p className="mt-3 flex items-center justify-center gap-1 font-semibold text-terracotta-deep">
          <Flame aria-hidden className="size-5" />
          {summary.streak} day streak
        </p>
      </Card>
      {unlocked.length > 0 && (
        <Card className="w-full max-w-sm text-left" aria-label="New achievements">
          <p className="mb-2 flex items-center gap-2 font-display font-bold text-forest">
            <Trophy aria-hidden className="size-5" />
            {unlocked.length === 1 ? "New achievement" : "New achievements"}
          </p>
          <ul className="grid gap-1">
            {unlocked.map((a) => (
              <li key={a.id} className="flex items-center gap-2">
                <Sparkles aria-hidden className="size-4 text-ochre-deep" />
                <span className="font-semibold">{a.title}</span>
                <span className="text-sm text-ink-soft">{a.description}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <div className="grid w-full max-w-sm gap-3">
        {nextLessonId ? (
          <ButtonLink href={`/lesson/${nextLessonId}`} size="lg" fullWidth>Next lesson</ButtonLink>
        ) : (
          <ButtonLink href="/dashboard" size="lg" fullWidth>Back to home</ButtonLink>
        )}
        <ButtonLink href="/path" variant="outline" fullWidth>Back to learning path</ButtonLink>
        <Button variant="outline" onClick={onReplay}>Replay (no repeat XP)</Button>
      </div>
    </div>
  );
}
