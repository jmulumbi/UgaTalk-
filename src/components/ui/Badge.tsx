import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type BadgeTone = "neutral" | "success" | "warning" | "sample";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-cream-deep text-ink",
  success: "bg-forest-soft text-forest",
  warning: "bg-ochre-soft text-ochre-deep",
  sample: "bg-terracotta-soft text-terracotta-deep",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}
      {...rest}
    />
  );
}
