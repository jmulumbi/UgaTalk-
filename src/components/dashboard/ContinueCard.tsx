import { Mascot } from "@/components/brand/Mascot";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { LessonSummary } from "@/content/schema";

export function ContinueCard({ next, unitTitle }: { next: LessonSummary | null; unitTitle?: string }) {
  return (
    <Card tone="forest" className="flex items-center gap-4 p-6">
      <Mascot className="size-24 shrink-0 max-sm:hidden" />
      <div className="min-w-0 flex-1">
        {next ? (
          <>
            <p className="text-sm text-cream/80">{unitTitle}</p>
            <h2 className="font-display text-2xl font-extrabold">{next.title}</h2>
            <p className="mb-4 flex flex-wrap items-center gap-2 text-cream/80">
              About {next.estimatedMinutes} min
              {!next.verified && <Badge tone="sample">Sample content</Badge>}
            </p>
            <ButtonLink href={`/lesson/${next.id}`} variant="accent" size="lg">Continue learning</ButtonLink>
          </>
        ) : (
          <>
            <h2 className="font-display text-2xl font-extrabold">Path complete</h2>
            <p className="mb-4 text-cream/80">You finished every lesson. Replay any of them from the learning path.</p>
            <ButtonLink href="/path" variant="accent" size="lg">View learning path</ButtonLink>
          </>
        )}
      </div>
    </Card>
  );
}
