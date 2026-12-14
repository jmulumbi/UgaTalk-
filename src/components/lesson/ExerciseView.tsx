"use client";

import type { Exercise } from "@/content/schema";
import { ChoiceList } from "./ChoiceList";
import { ExerciseShell } from "./ExerciseShell";
import { Listening } from "./Listening";
import { Matching } from "./Matching";
import { SentenceBuilder } from "./SentenceBuilder";

interface ExerciseViewProps {
  exercise: Exercise;
  locked: boolean;
  onSubmit: (correct: boolean) => void;
}

/** Picks the right exercise component. Mount with key={exercise.id} so each exercise starts fresh. */
export function ExerciseView({ exercise, locked, onSubmit }: ExerciseViewProps) {
  const shell = { prompt: exercise.prompt, verified: exercise.verified };
  switch (exercise.type) {
    case "multiple-choice":
      return (
        <ExerciseShell {...shell}>
          <ChoiceList name={exercise.id} legend={exercise.prompt} choices={exercise.choices} correctChoiceId={exercise.correctChoiceId} locked={locked} onSubmit={onSubmit} />
        </ExerciseShell>
      );
    case "listening":
      return (
        <ExerciseShell {...shell}>
          <Listening exercise={exercise} locked={locked} onSubmit={onSubmit} />
        </ExerciseShell>
      );
    case "matching":
      return (
        <ExerciseShell {...shell} instruction="Tap a term, then tap its meaning.">
          <Matching exercise={exercise} locked={locked} onSubmit={onSubmit} />
        </ExerciseShell>
      );
    case "sentence-build":
      return (
        <ExerciseShell {...shell} instruction={exercise.hint}>
          <SentenceBuilder exercise={exercise} locked={locked} onSubmit={onSubmit} />
        </ExerciseShell>
      );
  }
}
