import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface StatCardProps {
  icon: LucideIcon;
  value: number | string;
  label: string;
  hint?: string;
  iconClass?: string;
}

export function StatCard({ icon: Icon, value, label, hint, iconClass = "bg-ochre-soft text-ochre-deep" }: StatCardProps) {
  return (
    <Card className="flex flex-col gap-1">
      <span className={`grid size-10 place-items-center rounded-xl ${iconClass}`}>
        <Icon aria-hidden className="size-5" />
      </span>
      <p className="mt-1 font-display text-3xl font-extrabold text-forest">{value}</p>
      <p className="font-semibold text-ink">{label}</p>
      {hint && <p className="text-sm text-ink-soft">{hint}</p>}
    </Card>
  );
}
