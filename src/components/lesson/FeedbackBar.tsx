"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface FeedbackBarProps {
  correct: boolean;
  correctAnswer: string;
  isLast: boolean;
  onContinue: () => void;
}

export function FeedbackBar({ correct, correctAnswer, isLast, onContinue }: FeedbackBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Move focus to the action so keyboard users can continue with Enter.
  useEffect(() => ref.current?.querySelector("button")?.focus(), []);

  const Icon = correct ? CircleCheck : CircleX;
  return (
    <div ref={ref} className={cn("rounded-t-3xl p-4 md:rounded-3xl", correct ? "bg-forest-soft text-forest" : "bg-terracotta-soft text-terracotta-deep")}>
      <p className="flex items-center gap-2 font-display text-xl font-extrabold">
        <Icon aria-hidden className="size-6" />
        {correct ? "Correct!" : "Not quite"}
      </p>
      {!correct && (
        <p className="mt-1 text-ink">
          Correct answer: <strong>{correctAnswer}</strong>
        </p>
      )}
      <Button className="mt-3" size="lg" fullWidth variant={correct ? "primary" : "danger"} onClick={onContinue}>
        {isLast ? "Finish lesson" : "Continue"}
      </Button>
    </div>
  );
}
