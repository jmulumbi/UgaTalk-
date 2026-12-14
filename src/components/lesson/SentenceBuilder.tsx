"use client";

import { useState } from "react";
import type { SentenceBuildExercise } from "@/content/schema";
import { isSentenceCorrect } from "@/lib/answers";
import { cn } from "@/lib/cn";
import { CheckButton } from "./CheckButton";

const tile = "rounded-xl border-2 border-cream-deep bg-paper px-4 py-2 font-semibold shadow-[0_3px_0_0_var(--color-cream-deep)] transition hover:bg-cream disabled:shadow-none";

interface SentenceBuilderProps {
  exercise: SentenceBuildExercise;
  locked: boolean;
  onSubmit: (correct: boolean) => void;
}

/** Tap tiles to move them into the sentence; tap a placed tile to return it. */
export function SentenceBuilder({ exercise, locked, onSubmit }: SentenceBuilderProps) {
  const [chosen, setChosen] = useState<string[]>([]);
  const textOf = (id: string) => exercise.wordBank.find((t) => t.id === id)?.text ?? id;
  const correct = locked && isSentenceCorrect(exercise, chosen);

  return (
    <>
      <div
        aria-label="Your sentence"
        role="group"
        className={cn(
          "flex min-h-20 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed p-3",
          !locked && "border-cream-deep bg-paper",
          locked && (correct ? "border-forest bg-forest-soft" : "border-terracotta bg-terracotta-soft"),
        )}
      >
        {chosen.length === 0 && <p className="self-center text-ink-soft">Tap the tiles below to build the sentence.</p>}
        {chosen.map((id) => (
          <button key={id} type="button" disabled={locked} className={tile} aria-label={`Remove ${textOf(id)}`} onClick={() => setChosen((c) => c.filter((x) => x !== id))}>
            {textOf(id)}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Word bank" className="mt-4 flex flex-wrap gap-2">
        {exercise.wordBank.map((t) => (
          <button key={t.id} type="button" disabled={locked || chosen.includes(t.id)} className={cn(tile, chosen.includes(t.id) && "opacity-30")} onClick={() => setChosen((c) => [...c, t.id])}>
            {t.text}
          </button>
        ))}
      </div>
      {!locked && <CheckButton disabled={chosen.length === 0} onClick={() => onSubmit(isSentenceCorrect(exercise, chosen))} />}
    </>
  );
}
