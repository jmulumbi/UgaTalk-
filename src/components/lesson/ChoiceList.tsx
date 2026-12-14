"use client";

import { useState } from "react";
import type { Choice } from "@/content/schema";
import { cn } from "@/lib/cn";
import { CheckButton } from "./CheckButton";

interface ChoiceListProps {
  name: string;
  legend: string;
  choices: Choice[];
  correctChoiceId: string;
  locked: boolean;
  onSubmit: (correct: boolean) => void;
}

/** Native radio inputs give arrow-key navigation and screen-reader semantics for free. */
export function ChoiceList({ name, legend, choices, correctChoiceId, locked, onSubmit }: ChoiceListProps) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <>
      <fieldset disabled={locked} className="grid gap-3">
        <legend className="sr-only">{legend}</legend>
        {choices.map((choice) => {
          const isSelected = selected === choice.id;
          const showCorrect = locked && choice.id === correctChoiceId;
          const showWrong = locked && isSelected && !showCorrect;
          return (
            <label key={choice.id} className="block cursor-pointer">
              <input type="radio" name={name} className="peer sr-only" checked={isSelected} onChange={() => setSelected(choice.id)} />
              <span
                className={cn(
                  "block rounded-2xl border-2 bg-paper p-4 text-lg font-semibold transition peer-focus-visible:ring-4 peer-focus-visible:ring-ochre",
                  isSelected && !locked ? "border-forest bg-forest-soft" : "border-cream-deep hover:bg-cream",
                  showCorrect && "animate-pop border-forest bg-forest-soft",
                  showWrong && "animate-shake border-terracotta bg-terracotta-soft",
                )}
              >
                {choice.text}
              </span>
            </label>
          );
        })}
      </fieldset>
      {!locked && <CheckButton disabled={selected === null} onClick={() => selected && onSubmit(selected === correctChoiceId)} />}
    </>
  );
}
