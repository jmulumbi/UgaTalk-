import { CircleCheck, Target } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface DailyChallengeCardProps {
  done: boolean;
  nextLessonId: string | null;
}

export function DailyChallengeCard({ done, nextLessonId }: DailyChallengeCardProps) {
  return (
    <Card tone={done ? "paper" : "terracotta"} className="flex items-center gap-4">
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${done ? "bg-forest-soft text-forest" : "bg-terracotta-deep text-white"}`}>
        {done ? <CircleCheck aria-hidden className="size-6" /> : <Target aria-hidden className="size-6" />}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-lg font-bold text-forest">Daily challenge</h2>
        <p className="text-ink-soft">{done ? "Done. You finished a lesson today and your streak is safe." : "Finish one lesson today to keep your streak going."}</p>
      </div>
      {!done && nextLessonId && <ButtonLink href={`/lesson/${nextLessonId}`}>Start</ButtonLink>}
    </Card>
  );
}
