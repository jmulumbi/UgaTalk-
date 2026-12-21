# Moving from placeholder content to the verified Luganda dataset

Work through this in order. Nothing outside `src/content` should need to change except where noted.

## 1. Decide the source of truth
- [ ] Pick a format and home for the dataset (TypeScript files, JSON in the repo, or Supabase tables).
- [ ] Agree a style guide with your Luganda reviewers (spelling and orthography conventions, how to write long vowels and double consonants, capitalisation, punctuation).
- [ ] Decide who signs content off and how that is recorded.

## 2. Produce the content in the existing schema (`src/content/schema.ts`)
- [ ] **Vocabulary** (`VocabItem`): `id`, `luganda`, `english`, optional `partOfSpeech`, `audio`, `verified`.
- [ ] **Units** (`Unit`): `id`, `order`, `title`, `description`, `accent`, `verified`.
- [ ] **Lessons** (`Lesson`): `id`, `unitId`, `order`, `title`, `description`, `estimatedMinutes`, `vocabIds`, `exercises`, `verified`.
- [ ] **Exercises**: `multiple-choice`, `matching`, `sentence-build`, `listening`, each with `verified`.
- [ ] Set `verified: true` only after a speaker has reviewed that specific item. The "Sample content" badge disappears automatically for verified lessons and exercises.
- [ ] Authoring rules: the correct choice must be among the choices; matching needs at least 2 pairs; sentence tiles in `correctOrder` must exist in `wordBank`; add plausible distractors.

## 3. Replace the placeholder files
- [ ] Replace `vocab.placeholder.ts`, `units.placeholder.ts` and `lessons.placeholder.ts` (or write a new `ContentRepository`). `lessons.placeholder.ts` is a generator, so delete it rather than editing it.
- [ ] Update the imports in `content/repository.ts`.
- [ ] Run `validateContent(units, lessons, vocab)` on the real data and fix every problem it reports. Add a test that runs it on the real dataset.

## 4. Handle saved progress and IDs
- [ ] Saved progress refers to lesson, exercise and vocabulary **IDs**. New IDs make old saved progress meaningless, and stale entries are still counted by the profile stats.
- [ ] Simplest safe option: bump `PROGRESS_VERSION` in `lib/progress.ts` and the key in `lib/progress-store.ts` to `v2`, so demo progress is discarded.
- [ ] If real users will already have progress, write a migration instead, and make stats ignore IDs that no longer exist.
- [ ] After a content release, never change an ID that users may have progress against.

## 5. Update everything that assumes the placeholder shape
- [ ] **Achievements** (`content/achievements.ts`): "Complete all 10 lessons" and the thresholds (5 lessons, 100 and 300 XP, 20 words) assume 10 lessons and 5 exercises each. Recompute them for the real path.
- [ ] **Tests** that hard-code placeholder facts will fail by design and must be updated: lesson count of 10, the unit grouping `[3, 2, 3, 2]`, 5 exercises per lesson, 70 XP for a perfect first run, and the UI tests that expect `+70 XP`.
- [ ] **XP values** (`lib/xp.ts`) and the daily goal (`lib/progress.ts`) if the lesson length changes.
- [ ] **Seed data**: decide whether new users should still start with a sample streak and 145 XP. Probably not; edit `createDefaultProgress`.

## 6. Audio
- [ ] Record or license audio with the speakers' consent; record who the speaker is.
- [ ] Choose a hosting location and format (mp3 or m4a work in all major browsers).
- [ ] Set `audio: { src, status: "recorded", speaker }` on vocabulary and listening exercises.
- [ ] Test playback on iOS Safari, which has the strictest autoplay rules (the player only plays on a tap).
- [ ] Remove `transcript` from listening exercises once audio exists; it only shows when audio is missing.

## 7. Characters and fonts
- [ ] If the dataset uses characters outside basic Latin (for example ŋ), add the `latin-ext` subset to the fonts in `src/app/layout.tsx` and check that every character renders.

## 8. Tutor
- [ ] Replace `tutor.placeholder.ts` and implement a real `TutorService` behind `createTutorService()`.
- [ ] Keep the API key on the server; call it through a server route, never from the browser.
- [ ] Ground replies in the verified dataset and instruct the model not to produce Luganda it cannot source from it.
- [ ] Add rate limiting, input limits and a privacy notice before logging any conversations.

## 9. Supabase (optional, later)
- [ ] Create tables mirroring the schema (`units`, `lessons`, `vocab`, `exercises`) and a `progress` table keyed by user.
- [ ] Add row-level security: content readable by everyone, progress only by its owner.
- [ ] Implement `SupabaseContentRepository` and a Supabase `ProgressStore`; switch them in the two factory functions.
- [ ] Add authentication, then move XP and streak calculation server-side if rankings or rewards depend on them.

## 10. Final sign-off
- [ ] `npm run check` passes against the real data.
- [ ] A Luganda speaker has played every lesson end to end, including audio.
- [ ] No `[Luganda term …]` or `[Sample …]` text remains: search the repository for `[Luganda`, `[English`, `[Sample` and `placeholder`.
- [ ] The README's placeholder warning is removed or updated.
