import type { VocabItem } from "./schema";

/**
 * PLACEHOLDER ONLY. These are NOT Luganda. Replace this file (or the repository
 * source) with verified vocabulary that matches the VocabItem schema.
 */
export const WORDS_PER_LESSON = 4;
export const LESSON_COUNT = 10;

export const vocab: VocabItem[] = Array.from({ length: WORDS_PER_LESSON * LESSON_COUNT }, (_, i): VocabItem => {
  const label = String(i + 1).padStart(2, "0");
  return {
    id: `vocab-${label}`,
    luganda: `[Luganda term ${label}]`,
    english: `[English meaning ${label}]`,
    audio: { src: null, status: "missing" },
    verified: false,
  };
});
