"use client";

import { Lock, X } from "lucide-react";
import Link from "next/link";
import { useReducer, useRef, useState } from "react";
import { ProgressGate } from "@/components/providers/ProgressGate";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Achievement, Lesson } from "@/content/schema";
import { useProgress } from "@/hooks/useProgress";
import { getCorrectAnswerText } from "@/lib/answers";
import { createLessonState, getAnsweredCount, lessonReducer } from "@/lib/lesson-engine";
import { getLessonStatuses } from "@/lib/path";
import type { LessonCompletionSummary } from "@/types/progress";
import { ExerciseView } from "./ExerciseView";
import { FeedbackBar } from "./FeedbackBar";
import { LessonComplete } from "./LessonComplete";

interface LessonPlayerProps {
  lesson: Lesson;
  /** Lesson ids in learning order, used to block lessons that are still locked. */
  lessonOrder: string[];
  nextLessonId: string | null;
  achievements: Achievement[];
}

export function LessonPlayer(props: LessonPlayerProps) {
  const { lesson, lessonOrder } = props;
  return (
    <ProgressGate>
      {(progress) =>
        getLessonStatuses(lessonOrder.map((id) => ({ id })), progress)[lesson.id] === "locked" ? (
          <EmptyState
            icon={Lock}
            title="This lesson is locked"
            description="Finish the previous lesson to unlock it."
            action={<ButtonLink href="/path">Back to learning path</ButtonLink>}
          />
        ) : (
          <LessonSession {...props} />
        )
      }
    </ProgressGate>
  );
}

function LessonSession({ lesson, nextLessonId, achievements }: LessonPlayerProps) {
  const { completeLesson } = useProgress();
  const [state, dispatch] = useReducer(lessonReducer, undefined, createLessonState);
  const [summary, setSummary] = useState<LessonCompletionSummary | null>(null);
  const committed = useRef(false);

  const total = lesson.exercises.length;
  const exercise = lesson.exercises[state.index];

  function handleContinue() {
    // Commit once, only when the final exercise is acknowledged.
    if (state.index + 1 >= total && !committed.current) {
      committed.current = true;
      setSummary(completeLesson(lesson, state.correctIds));
    }
    dispatch({ type: "next", total });
  }

  function handleReplay() {
    committed.current = false;
    setSummary(null);
    dispatch({ type: "restart" });
  }

  if (state.phase === "complete") {
    return summary ? (
      <LessonComplete summary={summary} achievements={achievements} nextLessonId={nextLessonId} onReplay={handleReplay} />
    ) : (
      <ErrorState description="Your result couldn't be saved. Go back to the learning path and try the lesson again." />
    );
  }
  if (!exercise) {
    return <EmptyState icon={Lock} title="No exercises yet" description="This lesson has no exercises." action={<ButtonLink href="/path">Back to learning path</ButtonLink>} />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center gap-3 py-4">
        <Link href="/path" aria-label="Leave lesson" className="grid size-10 place-items-center rounded-xl text-ink-soft hover:bg-cream-deep">
          <X aria-hidden className="size-6" />
        </Link>
        <ProgressBar label="Lesson progress" value={getAnsweredCount(state, total)} max={total} tone="forest" />
        <span className="text-sm font-semibold text-ink-soft" aria-hidden>{getAnsweredCount(state, total)}/{total}</span>
      </header>
      <main className="flex-1 pb-6">
        <ExerciseView key={exercise.id} exercise={exercise} locked={state.phase === "feedback"} onSubmit={(correct) => dispatch({ type: "answer", exerciseId: exercise.id, correct })} />
      </main>
      <div aria-live="polite" className="sticky bottom-0 -mx-4 md:mx-0 md:pb-4">
        {state.phase === "feedback" && (
          <FeedbackBar correct={state.lastCorrect === true} correctAnswer={getCorrectAnswerText(exercise)} isLast={state.index + 1 >= total} onContinue={handleContinue} />
        )}
      </div>
    </div>
  );
}
