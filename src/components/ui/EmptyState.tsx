import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "./Card";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-ochre-soft text-ochre-deep">
        <Icon aria-hidden className="size-7" />
      </span>
      <h2 className="font-display text-xl font-bold text-forest">{title}</h2>
      <p className="max-w-sm text-ink-soft">{description}</p>
      {action}
    </Card>
  );
}
