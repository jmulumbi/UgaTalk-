import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Tone = "paper" | "forest" | "ochre" | "terracotta";

const tones: Record<Tone, string> = {
  paper: "bg-paper border-2 border-cream-deep text-ink",
  forest: "bg-forest text-cream",
  ochre: "bg-ochre-soft border-2 border-ochre/50 text-ink",
  terracotta: "bg-terracotta-soft border-2 border-terracotta/40 text-ink",
};

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: Tone;
}

export function Card({ tone = "paper", className, ...rest }: CardProps) {
  return <div className={cn("rounded-3xl p-5", tones[tone], className)} {...rest} />;
}
