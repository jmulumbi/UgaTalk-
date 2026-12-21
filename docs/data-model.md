# UgaTalk: Data Model

Part A documents what exists in code (`src/content/schema.ts`, `src/types/progress.ts`). Part B proposes what a complete application needs. Part B is a **design proposal, not implemented**.

## Part A: Entities that exist today

### A.1 Overview

```mermaid
erDiagram
  UNIT ||--o{ LESSON : "lesson.unitId"
  LESSON ||--|{ EXERCISE : "embedded array"
  LESSON }o--o{ VOCAB_ITEM : "lesson.vocabIds"
  EXERCISE }o--o{ VOCAB_ITEM : "exercise.vocabIds"
  VOCAB_ITEM ||--|| AUDIO_REF : "embedded"
  LISTENING_EXERCISE ||--|| AUDIO_REF : "embedded"
  USER_PROGRESS ||--o{ LESSON_PROGRESS : "lessons[lessonId]"
  USER_PROGRESS }o--o{ EXERCISE : "completedExerciseIds (soft ref)"
  USER_PROGRESS }o--o{ VOCAB_ITEM : "learnedVocabIds (soft ref)"
  USER_PROGRESS }o--o{ ACHIEVEMENT : "unlockedAchievementIds (soft ref)"
  USER_PROGRESS ||--|| STREAK_STATE : "streak"
```

"Soft ref" means a string ID with **no integrity enforcement**: deleting or renaming content leaves dangling IDs in saved progress `[VERIFIED by probe]`.

### A.2 Content entities (static, in repository files)

Storage: TypeScript arrays in `src/content/*.placeholder.ts` and `achievements.ts`. Access: `ContentRepository` (`content/repository.ts`). Written by developers only; no runtime mutation.

| Entity | Purpose | Fields | Relationships |
| --- | --- | --- | --- |
| `Unit` | Themed group of lessons | `id`, `order`, `title`, `description`, `accent` (`forest\|ochre\|terracotta`), `verified` | 1 → many `Lesson` via `lesson.unitId` |
| `Lesson` | One session; contains exercises | `id`, `unitId`, `order` (within unit), `title`, `description`, `estimatedMinutes`, `vocabIds[]`, `exercises[]`, `verified` | belongs to `Unit`; embeds `Exercise[]`; references `VocabItem` |
| `LessonSummary` | `Lesson` minus exercises, plus `exerciseCount`; payload-light view for client screens | as `Lesson` | derived by `toSummary()` in `repository.ts` |
| `VocabItem` | One term | `id`, `luganda`, `english`, `partOfSpeech?`, `audio`, `verified` | referenced by lessons and exercises |
| `AudioRef` | Recording pointer | `src: string\|null`, `status: "missing"\|"recorded"`, `speaker?` | embedded in `VocabItem` and `ListeningExercise` |
| `Exercise` (union) | One question | common: `id`, `prompt`, `vocabIds[]`, `verified`; see below | embedded in `Lesson` |
| `MultipleChoiceExercise` | pick one | `choices: Choice[]`, `correctChoiceId` | |
| `MatchingExercise` | pair terms | `pairs: {id,left,right}[]` | |
| `SentenceBuildExercise` | order tiles | `hint?`, `wordBank: Choice[]`, `correctOrder: string[]` | `correctOrder` ids must exist in `wordBank` |
| `ListeningExercise` | audio → choice | `audio`, `transcript?`, `choices`, `correctChoiceId` | |
| `Achievement` | Unlockable badge | `id`, `title`, `description`, `icon`, `condition` (union: lessons-completed, total-xp, streak, words-learned) | evaluated by `lib/achievements.ts` |
| `TutorContent` | Mock tutor data | `greeting`, `suggestedQuestions[]`, `replies[]` (`keywords`, `text`), `fallbackReply` | consumed by `MockTutorService` |

**Integrity.** Compile-time types plus `validateContent` (`content/validate.ts`), which checks unknown unit/vocab references, duplicate IDs, empty lessons, answer key presence, matching ≥ 2 pairs, sentence tile references. It runs only in tests. Not checked: duplicate `order` values, `Unit.order` gaps, vocab used by no lesson, choice text duplicates, empty strings.

**Security concern.** Answer keys (`correctChoiceId`, `correctOrder`, pair ids) are part of the object sent to the browser. Acceptable for practice; not for anything competitive or certified.

### A.3 User entities (dynamic, per browser)

Storage: one JSON document at `localStorage["ugatalk:progress:v1"]`. Access: `ProgressStore` (`lib/progress-store.ts`) → `ProgressProvider` → `useProgress()`.

| Entity | Fields | Notes |
| --- | --- | --- |
| `UserProgress` | `version: 1`, `sampleData`, `totalXp`, `dailyGoalXp`, `completedExerciseIds[]`, `learnedVocabIds[]`, `lessons: Record<lessonId, LessonProgress>`, `dailyXp: Record<YYYY-MM-DD, number>`, `streak`, `unlockedAchievementIds[]` | whole document rewritten on every save (~0.5 KB after one lesson) |
| `LessonProgress` | `completedAt`, `lastCompletedAt`, `bestScore` (0-100), `attempts` | existence of the key *is* the "completed" flag |
| `StreakState` | `current`, `longest`, `lastActiveDate` (local `YYYY-MM-DD`) | display streak lapses to 0 after a missed day (`getDisplayStreak`) |
| `LessonCompletionSummary` | `lessonId`, `xpEarned`, `exerciseXp`, `bonusXp`, `firstCompletion`, `score`, `streak`, `newAchievementIds` | transient result; never stored |

**Integrity problems (all `[VERIFIED]`):**
1. `sampleData` is set true by `createDefaultProgress` and **never set false**; every real user is permanently labelled "Sample data" and starts with fake 145 XP and a 4-day streak, which also unlocks `xp-100` and `streak-3` after the first lesson.
2. `getStats` counts `Object.keys(progress.lessons)` and `learnedVocabIds.length` without checking IDs still exist.
3. `parseProgress` validates types, not ranges or consistency; a tampered `totalXp: 9999999` is accepted.
4. Wrong answers are not stored; only `bestScore` per lesson and the set of ever-correct exercises exist. There is no attempt history, so no analytics or spaced repetition is possible.
5. `completedExerciseIds` and `dailyXp` grow without bound (small in practice).
6. Multi-tab: last write wins.

### A.4 Ephemeral models (never persisted)

`LessonState` (`index`, `phase`, `correctIds`, `lastCorrect`), `ChatState` (`messages`, `pending`, `error`), `TutorMessage` (`id`, `role`, `text`, `createdAt`), `XpAward`, `WeeklyDay`, `LessonStatus`.

---

## Part B: What a complete Luganda-learning product needs (proposal)

Priority key: **P0** needed before real users; **P1** needed for a complete product; **P2** later.

### B.1 Target entity map

```mermaid
erDiagram
  USER ||--|| PROFILE : has
  PATH ||--|{ UNIT : contains
  UNIT ||--|{ LESSON : contains
  LESSON ||--|{ EXERCISE : contains
  EXERCISE }o--o{ VOCAB_ENTRY : practises
  EXERCISE }o--o{ PHRASE : practises
  EXERCISE }o--o| GRAMMAR_CONCEPT : teaches
  VOCAB_ENTRY ||--o{ EXAMPLE_SENTENCE : "illustrated by"
  PHRASE ||--o{ EXAMPLE_SENTENCE : "illustrated by"
  GRAMMAR_CONCEPT ||--o{ EXAMPLE_SENTENCE : "illustrated by"
  VOCAB_ENTRY ||--o{ AUDIO_RECORDING : spoken
  PHRASE ||--o{ AUDIO_RECORDING : spoken
  EXAMPLE_SENTENCE ||--o{ AUDIO_RECORDING : spoken
  USER ||--o{ EXERCISE_ATTEMPT : makes
  EXERCISE ||--o{ EXERCISE_ATTEMPT : "attempted in"
  USER ||--o{ LESSON_PROGRESS : tracks
  USER ||--o{ XP_EVENT : earns
  USER ||--|| STREAK : has
  USER ||--o{ USER_ACHIEVEMENT : unlocks
  ACHIEVEMENT ||--o{ USER_ACHIEVEMENT : "granted as"
  USER ||--o{ TUTOR_CONVERSATION : opens
  TUTOR_CONVERSATION ||--|{ TUTOR_MESSAGE : contains
  USER ||--o{ WORD_MASTERY : "per word"
  VOCAB_ENTRY ||--o{ WORD_MASTERY : measured
```

### B.2 Entities

| Entity | Priority | Purpose | Key fields | Notes / concerns |
| --- | --- | --- | --- | --- |
| **User** | P0 | Identity | `id (uuid)`, email/provider, `created_at` | Delegate to auth provider (Supabase Auth). Never store passwords yourself |
| **Profile** | P0 | Public/app settings | `user_id`, `display_name`, `daily_goal_xp`, `timezone`, `locale`, `native_language`, `created_at` | Timezone is required for correct streaks. RLS: owner read/write |
| **Path** | P1 | A course (beginner, etc.) | `id`, `slug`, `title`, `level`, `status` | Code today has an implicit single path |
| **Unit** | P0 | Group of lessons | `id`, `path_id`, `position`, `title`, `description`, `status` | maps to current `Unit` |
| **Lesson** | P0 | Session | `id`, `unit_id`, `position`, `title`, `est_minutes`, `status` (`draft\|review\|published`), `content_version` | Keep exercises relational, not an embedded blob |
| **Exercise** | P0 | Question | `id`, `lesson_id`, `position`, `type`, `prompt`, `payload jsonb`, `status` | Type-specific payload validated by a schema; answer keys stay server-side |
| **Vocabulary entry** | P0 | Word/term | `id`, `luganda`, `english`, `part_of_speech`, `notes`, `verification_status`, `reviewed_by`, `reviewed_at` | Verification fields enforce the "no unverified Luganda" rule in the database |
| **Phrase** | P1 | Multi-word expression | `id`, `luganda`, `english`, `register`, `verification_*` | Separate from vocab because phrases are taught as units |
| **Grammar concept** | P1 | Rule | `id`, `title`, `explanation_md`, `level`, `verification_*` | Linked to exercises that drill it |
| **Example sentence** | P1 | Context for any of the above | `id`, `luganda`, `english`, polymorphic link (`vocab_id`\|`phrase_id`\|`grammar_id`) | Prefer a join table over a polymorphic column for FK integrity |
| **Audio recording** | P0 for listening | Speech file | `id`, `owner_type/id` (or join tables), `storage_path`, `duration_ms`, `speaker_id`, `consent_ref`, `licence`, `status` | Store speaker consent/licence. Serve via signed URLs or CDN |
| **Speaker** | P1 | Who recorded | `id`, `name/alias`, `dialect`, `consent_ref` | Needed for licensing and quality review |
| **Exercise attempt** | P0 | One answer event | `id`, `user_id`, `exercise_id`, `lesson_run_id`, `answer jsonb`, `is_correct`, `attempt_no`, `client_event_id (unique)`, `created_at` | `client_event_id` gives idempotency. Powers analytics, spaced repetition, anti-cheat |
| **Lesson run** | P1 | One play-through | `id`, `user_id`, `lesson_id`, `started_at`, `completed_at`, `score` | Groups attempts; replaces today's `attempts` counter |
| **Lesson progress** | P0 | Per-user lesson state | `(user_id, lesson_id)` PK, `first_completed_at`, `best_score`, `run_count` | Derivable from runs but cached for fast path rendering |
| **XP event** | P0 | Ledger | `id`, `user_id`, `amount`, `reason`, `source_type/id`, `created_at`, **unique `(user_id, source_type, source_id)`** | Append-only. `total_xp` is a sum or maintained view. The unique constraint enforces "no repeat XP" in the database |
| **Streak** | P0 | Daily consistency | `user_id`, `current`, `longest`, `last_active_date`, `freeze_count` | Compute in the user's timezone, server-side |
| **Achievement** | P1 | Definition | `id`, `slug`, `title`, `description`, `icon`, `condition jsonb` | Today's `Achievement` |
| **User achievement** | P1 | Unlock | `(user_id, achievement_id)` PK, `unlocked_at` | |
| **Word mastery** | P2 | Spaced repetition | `(user_id, vocab_id)`, `ease`, `interval_days`, `due_at`, `last_result` | Needs attempts first |
| **Tutor conversation** | P1 | Chat session | `id`, `user_id`, `created_at`, `title` | Retention/privacy policy needed |
| **Tutor message** | P1 | One turn | `id`, `conversation_id`, `role`, `content`, `model`, `tokens_in/out`, `flagged`, `created_at` | Log for evals and abuse review. Treat as personal data |
| **Content version / change log** | P2 | Authoring audit | `entity`, `entity_id`, `version`, `changed_by`, `diff` | Supports review workflow |

### B.3 Design principles for the database

1. **Stable keys.** Give content a permanent `slug` plus a `uuid`; progress references those. Never reuse or renumber (today's soft refs break otherwise).
2. **Server-authoritative progress.** A single server function (RPC or route handler) records attempts and XP events in one transaction, with the unique constraint above.
3. **Row-level security.** Content: public read of `published` rows, write by editors only. User tables: `auth.uid() = user_id` for select/insert; no client update of XP or streak.
4. **Keep answer keys off the client.** Check answers server-side (or ship hashed/obfuscated keys only for practice mode).
5. **Verification as data.** `verification_status` + reviewer columns, with a database check that learner-visible rows are `verified`.
6. **Timezone.** Store timestamps in UTC and the user's IANA timezone; derive "day" server-side.
7. **Migration path.** Keep the three interfaces; add `Supabase*` implementations. A one-time import turns anonymous `localStorage` progress into attempts/XP events (with a cap or re-validation, since client data is untrusted).

### B.4 What can wait

Phrases, grammar, example sentences, mastery and content change logs are not needed to ship a credible first release. Users, attempts, XP events, lesson progress, streaks, verified vocabulary, lessons/exercises and audio are.
