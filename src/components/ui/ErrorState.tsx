import { TriangleAlert } from "lucide-react";
import { Button } from "./Button";
import { Card } from "./Card";

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({ title = "Something went wrong", description, onRetry }: ErrorStateProps) {
  return (
    <Card tone="terracotta" role="alert" className="flex flex-col items-start gap-3">
      <div className="flex items-center gap-2 text-terracotta-deep">
        <TriangleAlert aria-hidden className="size-5" />
        <h2 className="font-display text-lg font-bold">{title}</h2>
      </div>
      <p className="text-ink-soft">{description}</p>
      {onRetry && (
        <Button variant="danger" onClick={onRetry}>
          Try again
        </Button>
      )}
    </Card>
  );
}
