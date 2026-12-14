import { Check, Lock, Play } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { LessonSummary } from "@/content/schema";
import { cn } from "@/lib/cn";
import type { LessonStatus } from "@/lib/path";

interface LessonNodeProps {
  lesson: LessonSummary;
  status: LessonStatus;
  bestScore?: number;
  isLast: boolean;
}

const circle: Record<LessonStatus, string> = {
  completed: "bg-forest text-cream",
  available: "bg-ochre text-forest-deep shadow-[0_4px_0_0_var(--color-ochre-deep)]",
  locked: "bg-cream-deep text-ink-soft",
};

export function LessonNode({ lesson, status, bestScore, isLast }: LessonNodeProps) {
  const Icon = status === "completed" ? Check : status === "available" ? Play : Lock;
  const body = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-lg font-bold text-forest">{lesson.title}</h3>
        {!lesson.verified && <Badge tone="sample">Sample content</Badge>}
      </div>
      <p className="text-ink-soft">{lesson.description}</p>
      <p className="mt-1 text-sm font-semibold text-ink-soft">
        {status === "completed" && `Completed · best score ${bestScore ?? 0}% · replay earns no XP`}
        {status === "available" && `${lesson.exerciseCount} exercises · about ${lesson.estimatedMinutes} min`}
        {status === "locked" && <span><span className="sr-only">Locked. </span>Finish the previous lesson to unlock</span>}
      </p>
    </>
  );
  const cardClass = cn(
    "block flex-1 rounded-3xl border-2 p-4",
    status === "available" && "border-ochre bg-ochre-soft",
    status === "completed" && "border-cream-deep bg-paper transition hover:bg-cream",
    status === "locked" && "border-cream-deep bg-paper/60 opacity-75",
  );

  return (
    <li className="relative flex gap-4 pb-4">
      {!isLast && <span aria-hidden className="absolute top-12 -bottom-0 left-6 w-1 -translate-x-1/2 rounded bg-cream-deep" />}
      <span aria-hidden className={cn("z-10 grid size-12 shrink-0 place-items-center rounded-full", circle[status])}>
        <Icon className="size-5" />
      </span>
      {status === "locked" ? (
        <div className={cardClass} aria-disabled="true">{body}</div>
      ) : (
        <Link href={`/lesson/${lesson.id}`} className={cardClass}>{body}</Link>
      )}
    </li>
  );
}
