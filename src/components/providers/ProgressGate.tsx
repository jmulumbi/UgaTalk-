"use client";

import { useMemo, type ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { useProgress } from "@/hooks/useProgress";
import type { UserProgress } from "@/types/progress";

function Skeleton() {
  return (
    <div className="grid animate-pulse gap-4" role="status" aria-label="Loading your progress">
      <div className="h-40 rounded-3xl bg-cream-deep" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-28 rounded-3xl bg-cream-deep" />
        <div className="h-28 rounded-3xl bg-cream-deep" />
      </div>
      <div className="h-48 rounded-3xl bg-cream-deep" />
    </div>
  );
}

/** Renders children only once saved progress has loaded. `now` is stable per progress update. */
export function ProgressGate({ children }: { children: (progress: UserProgress, now: Date) => ReactNode }) {
  const { status, progress, saveFailed } = useProgress();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const now = useMemo(() => new Date(), [progress]);

  if (status === "loading") return <Skeleton />;
  if (status === "error" || !progress) {
    return <ErrorState description="Your saved progress couldn't be read. Reload the page to try again." onRetry={() => window.location.reload()} />;
  }
  return (
    <>
      {saveFailed && (
        <Card tone="ochre" role="status" className="mb-4 py-3 text-sm">
          Your latest progress couldn&apos;t be saved in this browser. Check that storage isn&apos;t full or blocked.
        </Card>
      )}
      {children(progress, now)}
    </>
  );
}
