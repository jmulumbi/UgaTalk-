import { cn } from "@/lib/cn";

interface ProgressBarProps {
  /** Current value, clamped to 0..max. */
  value: number;
  max?: number;
  label: string;
  tone?: "forest" | "ochre";
  className?: string;
}

export function ProgressBar({ value, max = 100, label, tone = "ochre", className }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, Math.max(0, value))}
      className={cn("h-3 w-full overflow-hidden rounded-full bg-cream-deep", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", tone === "ochre" ? "bg-ochre" : "bg-forest")}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
