"use client";

import { Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { MatchingExercise } from "@/content/schema";
import { getMatchingRightOrder, isPairCorrect } from "@/lib/answers";
import { cn } from "@/lib/cn";

type TileState = "idle" | "selected" | "matched" | "wrong";

const tileStyles: Record<TileState, string> = {
  idle: "border-cream-deep bg-paper hover:bg-cream",
  selected: "border-forest bg-forest-soft",
  matched: "border-forest bg-forest text-cream",
  wrong: "animate-shake border-terracotta bg-terracotta-soft",
};

function Tile({ label, state, disabled, onClick }: { label: string; state: TileState; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === "selected"}
      className={cn("flex min-h-14 w-full items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition", tileStyles[state])}
    >
      {label}
      {state === "matched" && <Check aria-label="matched" className="size-5 shrink-0" />}
    </button>
  );
}

interface MatchingProps {
  exercise: MatchingExercise;
  locked: boolean;
  onSubmit: (correct: boolean) => void;
}

/** Tap a term, then tap its meaning. Finishing the board submits; any wrong pairing makes it incorrect. */
export function Matching({ exercise, locked, onSubmit }: MatchingProps) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<{ left: string; right: string } | null>(null);
  const rightItems = useMemo(() => getMatchingRightOrder(exercise), [exercise]);

  useEffect(() => {
    if (!wrong) return;
    const timer = setTimeout(() => setWrong(null), 600);
    return () => clearTimeout(timer);
  }, [wrong]);

  function pickRight(rightId: string) {
    if (!selectedLeft) return;
    if (isPairCorrect(selectedLeft, rightId)) {
      const next = [...matched, rightId];
      setMatched(next);
      setSelectedLeft(null);
      if (next.length === exercise.pairs.length) onSubmit(mistakes === 0);
    } else {
      setMistakes((m) => m + 1);
      setWrong({ left: selectedLeft, right: rightId });
      setSelectedLeft(null);
    }
  }

  const leftState = (id: string): TileState => (matched.includes(id) ? "matched" : wrong?.left === id ? "wrong" : selectedLeft === id ? "selected" : "idle");
  const rightState = (id: string): TileState => (matched.includes(id) ? "matched" : wrong?.right === id ? "wrong" : "idle");

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="grid content-start gap-3" role="group" aria-label="Terms">
        {exercise.pairs.map((p) => (
          <Tile key={p.id} label={p.left} state={leftState(p.id)} disabled={locked || matched.includes(p.id)} onClick={() => setSelectedLeft(p.id)} />
        ))}
      </div>
      <div className="grid content-start gap-3" role="group" aria-label="Meanings">
        {rightItems.map((p) => (
          <Tile key={p.id} label={p.right} state={rightState(p.id)} disabled={locked || matched.includes(p.id) || !selectedLeft} onClick={() => pickRight(p.id)} />
        ))}
      </div>
    </div>
  );
}
