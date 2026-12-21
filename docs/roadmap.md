# UgaTalk: Roadmap to a Complete Application

Ordered by **dependency**, not by visual appeal. Each stage lists what must exist before it can start. Debt IDs (TD-nn) refer to `technical-debt.md`. Data entities refer to `data-model.md` Part B.

## Why this order

1. The integrity bugs in the current progress model are cheap to fix now and expensive once real users have data.
2. Nothing valuable can ship without a **verified dataset**; it is the longest lead-time item, so it starts early and runs in parallel.
3. The database, accounts and server-side progress form a chain: each needs the previous one.
4. The **AI tutor comes late** because it needs accounts (to rate-limit), verified content (to ground answers) and a server route (to hold the key). Building it earlier would only polish a mock.
5. Features that depend on attempt history (spaced repetition, analytics) must wait for attempts to be recorded.

```mermaid
flowchart LR
  R0["R0 Stabilise MVP"] --> R1["R1 Content pipeline<br/>+ verified dataset"]
  R0 --> R2["R2 Backend foundation"]
  R1 --> R2
  R2 --> R3["R3 Auth + profiles"]
  R3 --> R4["R4 Server-side progress<br/>attempts, XP ledger, streaks"]
  R1 --> R5["R5 Audio"]
  R2 --> R5
  R4 --> R6["R6 Learning quality<br/>retry, review, settings"]
  R1 --> R7["R7 AI tutor backend"]
  R3 --> R7
  R4 --> R7
  R4 --> R8["R8 Launch readiness"]
  R5 --> R8
  R6 --> R8
  R7 --> R8
```

Effort is deliberately not estimated: it depends on dataset size, review capacity and who builds what `[UNVERIFIED]`.

---

## R0: Stabilise the MVP

- **Objective:** remove known integrity defects and tidy the repo before building on it. No new infrastructure.
- **Dependencies:** none.
- **Features/changes:**
  - Retire sample data for real users: no seeded XP/streak outside a demo mode; set `sampleData = false` on first real completion (TD-02).
  - Decide and implement the completion rule: pass threshold or requeue-until-correct (TD-03). Update the test that currently asserts zero-score completion.
  - Make stats and path logic ignore IDs not in current content (TD-04).
  - Add `src/app/lesson/[id]/error.tsx` (TD-06).
  - Fix `engines`; pin `@types/node` (TD-12).
  - `useNow()` hook replacing the `ProgressGate` memo and its `eslint-disable` (TD-08, TD-18).
  - Rename `stage3/4/5.test.ts` by module; remove dead code (TD-11, TD-19); merge `docs/ARCHITECTURE.md` into `system-architecture.md`.
  - Add CI running `npm run check` and `next build` (TD-16).
- **Database:** none. **Backend:** none.
- **Frontend:** the lesson-end screen shows the pass/fail outcome; sample-data badge only in demo mode.
- **Security:** none new.
- **Acceptance criteria:** a fresh browser shows 0 XP, no streak and no "Sample data" badge; a 0% run does not unlock the next lesson (or whichever rule is chosen); removing a lesson from content does not change "lessons completed"; CI is green on every push.
- **Testing:** failing test first for each fix; one new UI test for the error boundary; `npm run check` in CI.

## R1: Content pipeline and verified dataset

- **Objective:** get real, reviewed Luganda content into the existing schema with automated validation.
- **Dependencies:** R0 (stable IDs and rules). Linguistic work can start immediately and in parallel with R0.
- **Features:**
  - Authoring format (JSON/YAML/spreadsheet) with a converter producing `Unit`/`Lesson`/`VocabItem`/`Exercise`.
  - Script that runs `validateContent` plus extra checks (duplicate order values, unused vocab, empty strings, duplicate choices, any `[Luganda`/`[Sample` text) and **fails CI**.
  - Review workflow: `verified` set only with reviewer name and date (reviewer metadata in the file format).
  - Style guide for orthography; font subset check for special characters (e.g. `latin-ext`).
  - Replace placeholder files and the generator; bump `PROGRESS_VERSION` (migration doc step 4).
- **Database:** none yet (files in repo).
- **Backend:** build-time script only.
- **Frontend:** "Sample content" badges disappear automatically for verified items; update hard-coded achievement copy (TD-19).
- **Security:** none (content is public). Record speaker/reviewer consent and licence for later audio.
- **Acceptance criteria:** CI fails if content is invalid or contains placeholder text; a Luganda speaker has played every lesson; tests no longer depend on placeholder counts.
- **Testing:** content validation tests on the real dataset; update tests hard-coded to 10 lessons / 70 XP; snapshot the unit/lesson structure.

## R2: Backend foundation

- **Objective:** a database and migration workflow that can hold content and, later, user data.
- **Dependencies:** R0, R1 (the content to load).
- **Features:** Supabase (or Postgres) project per environment; migrations in the repo; seed/import of verified content; `SupabaseContentRepository` behind `getContentRepository()` (static fallback kept); caching strategy for content.
- **Database changes:** `paths`, `units`, `lessons`, `exercises` (with `payload jsonb` + `status` + `content_version`), `vocab_entries`, link tables (`lesson_vocab`, `exercise_vocab`), verification columns; read-only public RLS for `published` rows.
- **Backend:** server-only DB client; environment variable handling (`.env.example` already reserves names); an import script that is idempotent.
- **Frontend:** none visible; server pages now await the Supabase repository.
- **Security:** RLS enabled on every table from day one; service-role key server-only; no secrets in `NEXT_PUBLIC_*`; learner-visible rows constrained to `verified`.
- **Acceptance criteria:** the app renders identical screens from the database as from files; importing twice changes nothing; an anonymous client cannot write; unpublished rows are invisible.
- **Testing:** repository contract tests that run against both implementations; RLS tests (anon can read published, cannot write); migration up/down test.

## R3: Authentication and profiles

- **Objective:** know who the learner is.
- **Dependencies:** R2.
- **Features:** sign-up/sign-in (email magic link and/or OAuth); sign-out; account deletion; profile with display name, timezone, daily goal; settings screen (finally lets the user change the goal, TD list in `UNFINISHED.md`); guest mode that keeps using `localStorage`.
- **Database changes:** `profiles` (`user_id`, `display_name`, `timezone`, `daily_goal_xp`, `locale`); trigger to create a profile on sign-up.
- **Backend:** auth session handling in Next (middleware to refresh sessions); server helpers to get the current user.
- **Frontend:** sign-in UI, profile/settings pages, personalised greeting; route protection only where needed (guest play remains allowed).
- **Security:** session cookies httpOnly/secure/sameSite; CSRF considerations for state-changing routes; email enumeration-safe messages; rate-limited auth endpoints; privacy notice and data-deletion path.
- **Acceptance criteria:** a user can sign up, sign out, sign in on another device and see their profile; unauthenticated users cannot read or write profiles (RLS test); deleting an account removes its data.
- **Testing:** auth flow E2E (Playwright); RLS tests for `profiles`; middleware redirect tests.

## R4: Server-side progress (attempts, XP ledger, streaks)

- **Objective:** make progress trustworthy and portable across devices; resolves TD-01, TD-07, TD-09, TD-13.
- **Dependencies:** R3.
- **Features:**
  - Lesson completion handled by one server function that records attempts, writes XP events idempotently, updates lesson progress and streak, and returns the summary the UI already expects (`LessonCompletionSummary`).
  - `SupabaseProgressStore` behind `getProgressStore()`; optimistic UI preserved.
  - Streaks computed in the user's stored timezone.
  - One-time import of guest `localStorage` progress with validation and caps.
  - Server-side answer checking so answer keys stop shipping to the browser (or an explicit decision to keep practice mode client-checked).
- **Database changes:** `exercise_attempts` (with `client_event_id` unique), `lesson_runs`, `lesson_progress`, `xp_events` with `unique(user_id, source_type, source_id)`, `streaks`, `achievements`, `user_achievements`; indexes on `(user_id, created_at)`.
- **Backend:** a transactional RPC or route handler (`complete_lesson`) using `ON CONFLICT DO NOTHING`; achievement evaluation server-side; idempotency via `client_event_id`.
- **Frontend:** `ProgressProvider` loads from the server store; offline/failed-write indicator; lock state derived from server progress; remove the seeded demo data path.
- **Security:** RLS `auth.uid() = user_id`; clients cannot insert XP or edit streaks directly; validate every input (ids, array sizes); rate-limit the completion endpoint; audit log of XP events.
- **Acceptance criteria:** replaying a lesson pays 0 XP **at the database level** (proved by a constraint, not only UI logic); editing `localStorage` or devtools cannot change XP; the same account on two devices shows identical progress; a streak survives a timezone change correctly.
- **Testing:** SQL-level tests for the unique constraints and the RPC; unit tests for streak calculation across timezones/DST; E2E for the full completion flow; load test the completion path.

## R5: Audio

- **Objective:** make listening exercises and pronunciation real.
- **Dependencies:** R1 (content IDs), R2 (storage and tables).
- **Features:** audio recording workflow with speaker consent and licence records; object storage + CDN; `AudioRef` populated with `status: "recorded"`; playback with loading/error states; vocabulary-level pronunciation buttons.
- **Database changes:** `audio_recordings`, `speakers` (consent reference, dialect), links to vocab/phrase/sentence.
- **Backend:** upload and review tooling (can be internal scripts); signed URLs if access control is needed.
- **Frontend:** `Listening` uses real audio (the `<audio>` path currently has no test and has never played a real file); playback speed control; retry on failure.
- **Security:** consent/licence stored for every recording; content-type and size limits on uploads; no public write access to the bucket.
- **Acceptance criteria:** every listening exercise has audio from a consented speaker; playback works on iOS Safari and Android Chrome; failures show a message and a retry.
- **Testing:** component tests with a mocked `HTMLMediaElement`; real-device manual pass; broken-URL error path test.

## R6: Learning-quality features

- **Objective:** improve how well people actually learn; all of these depend on attempt history from R4.
- **Dependencies:** R4.
- **Features:** retry/requeue of missed exercises within a lesson; per-word mastery and spaced-repetition review sessions; onboarding and placement; phrases, grammar concepts and example sentences; adjustable daily goal and reminders; review of mistakes.
- **Database changes:** `word_mastery` (due dates, intervals), `phrases`, `grammar_concepts`, `example_sentences` (+ join tables), richer `exercise_attempts` usage.
- **Backend:** review scheduler (SM-2 or FSRS) as a pure, tested module; endpoints for "due today".
- **Frontend:** review session screen reusing the existing exercise components; mistakes summary on the completion screen; settings controls.
- **Security:** same RLS patterns; validate scheduler inputs.
- **Acceptance criteria:** a missed word reappears on a defined schedule; review XP follows the same idempotent ledger rules; placement test routes the learner to a sensible unit.
- **Testing:** property tests for the scheduler; scenario tests across multiple days; accessibility check of new screens.

## R7: AI tutor backend

- **Objective:** replace `MockTutorService` safely, without inventing Luganda.
- **Dependencies:** R1 (verified content to ground on), R3 (identity for limits), R4 (context about what the learner knows).
- **Features:** server route that authenticates the user, validates and caps input, retrieves relevant verified vocabulary/grammar, calls the model with a constrained system prompt, streams the reply; stored conversations with retention policy; "report a bad answer" button; an evaluation set reviewed by Luganda speakers.
- **Database changes:** `tutor_conversations`, `tutor_messages` (model, token counts, flagged), report table.
- **Backend:** route handler; provider client with the API key from a server-only environment variable; rate limiting and spend caps; moderation; structured logging; timeout and retry policy.
- **Frontend:** change `TutorService` to support streaming and cancellation; message history persisted; error/rate-limit messages; keep the "preview" labelling until evaluation passes.
- **Security:** key never reaches the browser; prompt-injection defences (treat user and retrieved text as untrusted, no tool access without checks); PII handling and a privacy notice; abuse/rate limits per user and IP; cost alarms.
- **Acceptance criteria:** the tutor refuses or flags questions it cannot answer from verified content; evaluation set passes an agreed threshold; one user cannot exceed the limit; the API key cannot be recovered from the client bundle.
- **Testing:** contract tests against a fake provider; evaluation suite in CI (non-blocking at first); injection test cases; load and failure-mode tests (timeout, 429, partial stream); update `tests/ui/tutor.test.tsx` for streaming.

## R8: Launch readiness

- **Objective:** be operable, secure and accessible in production. Parts of this run continuously from R2 onward.
- **Dependencies:** R4 at minimum; R5–R7 as included in the launch scope.
- **Features:** error and performance monitoring; analytics with consent; security headers and CSP; accessibility audit and fixes (TD-10); Playwright E2E suite in CI; performance budget and device testing; backups and restore drills; privacy policy and data export/deletion; deployment pipeline with preview environments; browser-support declaration (TD-22); dependency update policy and the Next 16 upgrade plan (TD-12).
- **Database changes:** none structural; add indexes based on observed queries.
- **Backend:** health checks, structured logging, rate limits on all mutation routes.
- **Frontend:** polish identified by real-device testing; final mascot art; empty/error states reviewed.
- **Security:** penetration-style review of auth, RLS and the tutor endpoint; dependency scanning; secrets rotation process.
- **Acceptance criteria:** WCAG 2.2 AA audit passed with screen readers; E2E green on target browsers; error budget and alerts defined; restore tested; no placeholder text anywhere; privacy requirements met.
- **Testing:** full E2E, accessibility, load and security test passes; manual device checklist from the README expanded.

---

## What to avoid doing early

- **Leaderboards, social features, sharing:** need R4's trustworthy XP and a moderation story.
- **Heavy gamification (hearts, leagues, streak freezes):** depends on R4 and on a decision about the completion rule (R0).
- **More exercise types:** the four existing ones are enough until content exists.
- **Redesigning the UI:** nothing in the review calls for it; accessibility fixes can be targeted.
- **Rewriting the architecture:** the three interfaces were designed for exactly the changes above; validate them with R2/R4 before reconsidering.

## First three actions

1. **R0 integrity fixes** (TD-02, TD-03, TD-04): small, local, and they remove the risk of building the backend on wrong rules.
2. **Start the verified dataset and the R1 pipeline now:** the slowest dependency in the whole plan.
3. **R2 → R3 → R4 as one chain:** database, accounts, then server-side progress; this resolves the largest technical risks (TD-01, TD-07, TD-09, TD-13) in one coherent move.
