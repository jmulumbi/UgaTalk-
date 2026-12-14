"use client";

import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Achievement, Lesson } from "@/content/schema";
import { applyLessonCompletion } from "@/lib/completion";
import { getProgressStore } from "@/lib/progress-store";
import type { LessonCompletionSummary, UserProgress } from "@/types/progress";

export type ProgressStatus = "loading" | "ready" | "error";

export interface ProgressContextValue {
  status: ProgressStatus;
  progress: UserProgress | null;
  /** True when the last attempt to persist progress failed. */
  saveFailed: boolean;
  completeLesson: (lesson: Lesson, correctExerciseIds: string[]) => LessonCompletionSummary | null;
  resetProgress: () => Promise<void>;
}

export const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ achievements, children }: { achievements: Achievement[]; children: ReactNode }) {
  const [status, setStatus] = useState<ProgressStatus>("loading");
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const latest = useRef<UserProgress | null>(null);

  const commit = useCallback((next: UserProgress) => {
    latest.current = next;
    setProgress(next);
    getProgressStore()
      .save(next)
      .then(() => setSaveFailed(false))
      .catch(() => setSaveFailed(true));
  }, []);

  useEffect(() => {
    let cancelled = false;
    getProgressStore()
      .load()
      .then((loaded) => {
        if (cancelled) return;
        latest.current = loaded;
        setProgress(loaded);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, []);

  const completeLesson = useCallback(
    (lesson: Lesson, correctExerciseIds: string[]) => {
      if (!latest.current) return null;
      const result = applyLessonCompletion(latest.current, lesson, correctExerciseIds, achievements, new Date());
      commit(result.progress);
      return result.summary;
    },
    [achievements, commit],
  );

  const resetProgress = useCallback(async () => {
    commit(await getProgressStore().reset());
  }, [commit]);

  const value = useMemo(
    () => ({ status, progress, saveFailed, completeLesson, resetProgress }),
    [status, progress, saveFailed, completeLesson, resetProgress],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
