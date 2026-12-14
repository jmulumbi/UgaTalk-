"use client";

import { ErrorState } from "@/components/ui/ErrorState";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState description="This screen failed to load. Try again, and if it keeps happening, reload the page." onRetry={reset} />;
}
