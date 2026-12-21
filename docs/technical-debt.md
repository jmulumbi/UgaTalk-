# UgaTalk: Technical Debt and Engineering Risks

Every item below was confirmed by reading code, running a probe, or running a tool in this session unless tagged `[INFERRED]` or `[UNVERIFIED]`. "Production" means real users, real accounts, a verified Luganda dataset. For a private demo, several "must fix" items are optional.

**Scales.** Criticality: Critical / High / Medium / Low. Likelihood: how probable the problem is to occur. Impact: how bad it is when it does. Recommendations preserve working code; nothing here needs a rewrite.

## Summary table

| ID | Issue | Criticality | Likelihood | Impact | Must fix before production? |
| --- | --- | --- | --- | --- | --- |
| TD-01 | Progress and XP are client-authoritative and tamperable | **Critical** (if XP/streaks carry any value) | Certain | High | **Yes**, if anything depends on trust |
| TD-02 | `sampleData` never cleared; every user gets fake XP and streak | **High** | Certain | High | **Yes** |
| TD-03 | A lesson with every answer wrong completes, pays XP and unlocks the next | **High** | High | High (learning integrity) | **Decide**, then fix |
| TD-04 | Saved progress references content by soft IDs; changed content corrupts stats | **High** | Certain at dataset swap | High | **Yes** |
| TD-05 | All content is placeholder; no verified Luganda | **High** (product blocker) | Certain | Critical | **Yes** |
| TD-06 | No error boundary on `/lesson/[id]` | Medium | Medium | Medium | Yes |
| TD-07 | localStorage failure modes: silent discard, lost writes, multi-tab overwrite | Medium | Medium | Medium | Yes (for accounts: moot) |
| TD-08 | "Today" goes stale after midnight on an open page | Medium | Medium | Low–Medium | Should |
| TD-09 | Streaks use the device clock/timezone | Medium | Medium | Medium | Yes (with accounts) |
| TD-10 | Accessibility unaudited; latent contrast failure | Medium | Medium | Medium–High | Yes (audit) |
| TD-11 | Test gaps and test naming | Medium | n/a | Medium | Should |
| TD-12 | Dependency and engines risks; 2 audit findings | Medium | Low | Medium | Review; engines fix yes |
| TD-13 | Answer keys shipped to the browser | Medium | Certain | Low (practice) / High (assessment) | If assessed |
| TD-14 | No observability or error reporting | Medium | Certain | Medium | Yes |
| TD-15 | No security headers, CSP or rate limiting | Medium | n/a today | Medium | Yes, before any API |
| TD-16 | No CI, no content validation in the build | Medium | n/a | Medium | Should |
| TD-17 | Fragile placeholder generator | Low | Low | Low | No (delete at dataset swap) |
| TD-18 | Hook and effect workarounds in `ProgressGate` | Low | n/a | Low | No |
| TD-19 | Dead and duplicated code | Low | n/a | Low | No |
| TD-20 | Component coupling | Low | n/a | Low | No |
| TD-21 | Performance | Low | n/a | Low | No |
| TD-22 | Browser support not declared | Low | Low | Low–Medium | Should |
| TD-23 | Mock tutor limits what has been proven | Low (today) | n/a | High later | Before AI launch |

---

## Detail

### TD-01 · Client-authoritative progress `[VERIFIED]`
- **Evidence:** `parseProgress` (`src/lib/progress.ts:75`) accepts any numerically valid document. A probe fed `totalXp: 9999999` and a 400-day streak and it was accepted. There is no server.
- **Likelihood/impact:** anyone with DevTools can edit it. Harmless for a private demo; fatal for leaderboards, rewards or certificates.
- **Resolution:** server-side attempt/XP ledger with a unique `(user, source)` constraint (see `data-model.md`). Until then, never display ranks or grant anything of value.
- **Before production:** yes, for any feature that treats XP as trustworthy.

### TD-02 · `sampleData` never cleared `[VERIFIED]`
- **Evidence:** `grep sampleData` shows it is assigned in `createDefaultProgress` and `parseProgress` and read only in views; nothing sets it to `false`. A probe after a completed lesson still returned `true`. Seeded XP (145) and streak (4) also unlock `first-lesson`, `xp-100` and `streak-3` on the first lesson.
- **Impact:** real learners are permanently told their data is "sample", start with XP they didn't earn, and get achievements for nothing. The only way to remove sample data (Reset) restores it.
- **Resolution:** two small changes: default progress has no seed outside a demo mode (e.g. an env flag), and `sampleData` becomes `false` on first real completion. Add a test for both. Keep the seed behind a "demo mode" if wanted for screenshots.

### TD-03 · Zero-score completion unlocks the next lesson `[VERIFIED]`
- **Evidence:** probe: `applyLessonCompletion(…, correctExerciseIds: [])` → `xpEarned 20`, `score 0`, `lesson-02` status `available`. A unit test asserts this as intended (`stage4.test.ts`, "wrong answers earn no exercise XP but still complete the lesson").
- **Impact:** learners can click through without learning; the 20 XP "bonus" rewards finishing, not learning; streaks can be farmed.
- **Resolution (decision needed):** require a pass mark to unlock, or requeue wrong answers until correct, or award the bonus only above a threshold. Update the test to match the chosen rule.

### TD-04 · Soft IDs and stale stats `[VERIFIED]`
- **Evidence:** probe with a removed lesson id still counted toward `lessonsCompleted` and `wordsLearned` (`getStats`, `progress.ts:35`). Profile would show e.g. "11/10".
- **Impact:** any content edit, rename or removal skews progress; unlocking by position can re-lock or skip lessons.
- **Resolution:** (1) bump `PROGRESS_VERSION` when swapping to the real dataset (migration doc step 4); (2) make stats and path logic intersect with current content IDs; (3) adopt stable slugs and a "never reuse an id" rule.

### TD-05 · Placeholder content
Not code debt but the largest product risk. All content is `[Luganda term NN]`. `validateContent` guards structure, not linguistic correctness. **Resolution:** the migration checklist in `DATASET-MIGRATION.md`; add a CI rule that fails the build if any `[Luganda`/`[Sample` string remains in release content.

### TD-06 · No error boundary on the lesson route `[VERIFIED]`
- **Evidence:** only `src/app/(app)/error.tsx` exists. `/lesson/[id]` lives outside `(app)`, so a render error there falls through to Next's default error page without the app's styling or a retry path.
- **Resolution:** add `src/app/lesson/[id]/error.tsx` (or a root `src/app/error.tsx`) reusing `ErrorState`.

### TD-07 · Storage failure modes `[VERIFIED by code, probes]`
- Corrupt JSON is discarded silently (`progress-store.ts:23` catch) and later overwritten; the user is never told.
- `save` failure sets `saveFailed` (warning card) but there is no retry and data is lost when the tab closes.
- Two tabs overwrite each other (whole-document write; no `storage` event listener).
- Safari private mode/quotas can throw on `setItem` `[INFERRED]`.
- **Resolution:** log and surface "we couldn't read your saved progress"; keep a backup key before overwrite; listen to `storage` events or move to server storage (preferred).

### TD-08 · Stale "today" `[VERIFIED by reading]`
`ProgressGate.tsx:26` computes `now` in a `useMemo` keyed on `progress`, so an open page keeps yesterday's date until progress changes or the page reloads. Effects: goal ring, weekly chart, streak safety label. **Resolution:** a `useNow()` hook that ticks at local midnight (or on `visibilitychange`).

### TD-09 · Device-clock streaks `[INFERRED + code]`
Dates are local `YYYY-MM-DD` keys (`lib/dates.ts`). Changing the device date or timezone, or travelling, can add or lose streak days. **Resolution:** server-computed streaks in the user's stored IANA timezone.

### TD-10 · Accessibility `[VERIFIED partly]`
- **Measured contrast** (WCAG AA needs 4.5:1; I measured these pairs, not every combination in the UI): body ink on cream 12.7, ink-soft on cream 5.5, ink-soft on cream-deep 4.7, cream on forest 8.1, forest-deep on ochre 5.8, white on terracotta-deep 6.2, forest on forest-soft 7.9, terracotta-deep on terracotta-soft 4.8: all pass. **Fails:** `Badge tone="warning"` (ochre-deep on ochre-soft) = **3.05:1**; currently unused, so latent.
- **Unverified:** screen reader behaviour of the lesson (live regions, radio groups, matching groups), focus order, zoom/reflow at 200%, touch target sizes, colour-only signalling in matching (also uses an icon and `aria-pressed`).
- **Resolution:** add `jest-axe`/axe-core checks to UI tests; manual NVDA/VoiceOver pass; fix or delete the `warning` tone.

### TD-11 · Tests `[VERIFIED]`
- Logic coverage is strong (97.44% lines, 89.04% branches); **UI coverage is unmeasured** and covers only the lesson flow and tutor.
- Untested: `DashboardView`, `PathView`, `ProfileView`, `NavLink`, wrong-pair matching, wrong sentence order via UI, real-audio `Listening`, `ProgressProvider` save failure, `ResetDemo`, missing-lesson route.
- Files are named by stage (`stage3.test.ts`, `stage4.test.ts`, `stage5.test.ts`) rather than module.
- No E2E, visual or performance tests. `tests/ui/setup.ts` hand-rolls browser globals (brittle across Node versions).
- **Resolution:** rename tests by module; add view tests; add one Playwright smoke path (open lesson → complete → XP shown).

### TD-12 · Dependencies and engines `[VERIFIED]`
- `npm audit`: 2 findings (1 moderate, 1 high) in PostCSS nested under `next` (`node_modules/next/node_modules/postcss`). The suggested fix is a breaking upgrade to Next 16. The advisories concern processing untrusted CSS, which this app does not do; actual exploitability was **not** assessed `[UNVERIFIED]`. Do not run `npm audit fix --force`.
- `package.json` says `engines.node >= 20.9`, but your own install printed `EBADENGINE`: `eslint-visitor-keys@5.0.1` requires `^20.19.0 || ^22.13.0 || >=24` (you run 23.11). Fix the field to match.
- `@types/node` resolved to a version newer than the supported runtimes, so types may permit APIs missing on Node 20 `[INFERRED]`; pin it to the minimum runtime's major.
- All dependencies use caret ranges; no Dependabot/Renovate; no lockfile policy documented.
- Next 15 → 16 upgrade is a future event; plan it.

### TD-13 · Answer keys in the browser `[VERIFIED by design]`
The lesson page passes full `Lesson` objects (with `correctChoiceId`, `correctOrder`) as props to a client component, so they are in the RSC payload and DOM-inspectable. Fine for practice; unsuitable for tests or competitive features. **Resolution:** server-side checking via an API when attempts are recorded.

### TD-14 · Observability `[VERIFIED]`
Zero `console.*` calls; no error reporting, analytics or logging. Production failures would be invisible. **Resolution:** add Sentry (or similar) with PII scrubbing; log tutor errors server-side.

### TD-15 · Security headers and abuse controls `[VERIFIED]`
`next.config.ts` has no headers/CSP. No rate limiting (nothing to limit yet). **Resolution:** add security headers and a CSP before any API route exists; rate-limit and authenticate the tutor endpoint; keep `TUTOR_API_KEY` server-only (never `NEXT_PUBLIC_`).

### TD-16 · No CI, content validation not enforced `[VERIFIED]`
`validateContent` runs only in tests; there is no workflow file. **Resolution:** a GitHub Actions job running `npm run check` and `next build`, plus a content-validation script that fails on any problem.

### TD-17 · Fragile placeholder builder `[VERIFIED]`
`lessons.placeholder.ts` uses `idOf` with `endsWith("c…")` and a double-`map` rotation in `choices`; correct but hard to read. It is throw-away. **Resolution:** delete at dataset swap; do not extend.

### TD-18 · `ProgressGate` hook workaround
Single `eslint-disable react-hooks/exhaustive-deps` in the codebase (`ProgressGate.tsx:25-26`). Resolved by TD-08's `useNow()`.

### TD-19 · Dead and duplicated code `[VERIFIED by grep]`
- Never read: `Unit.verified`; Badge tones `success`, `warning`, `neutral`; `LESSON_COUNT` (`vocab.placeholder.ts`); `Lesson.estimatedMinutes` is read, `getUnitProgress().percent` is not.
- Duplication: `toSummary()` hand-copies `Lesson` fields (drift risk when `Lesson` gains a field); achievement copy hard-codes "10 lessons" and thresholds (`achievements.ts`).
- Overlapping docs: `docs/ARCHITECTURE.md` vs `docs/system-architecture.md`.
- **Resolution:** derive `LessonSummary` with `Omit<Lesson,"exercises">` plus a typed mapper; generate achievement text from thresholds; merge docs.

### TD-20 · Coupling `[VERIFIED]`
No giant components (largest: `LessonPlayer.tsx`, 103 lines). Tight coupling points: `LessonSession` ↔ `useProgress()`; `ProgressProvider` takes `achievements` as a prop so it cannot be used without the root layout wiring; the lock rule lives in the player, not the server. **Resolution:** pass `completeLesson` as a prop to `LessonSession` for easier testing; enforce locks server-side once accounts exist.

### TD-21 · Performance `[VERIFIED build output]`
Shared JS 103 kB; route JS 2.5–6.2 kB; first-load 112–118 kB; static pages except the lesson route (dynamic, no `generateStaticParams`). No images; fonts are self-hosted by `next/font` at build. Single Context re-renders all consumers on each progress change; negligible at this size. **Resolution:** none needed now; add `generateStaticParams` for lessons if content stays static; measure with Lighthouse on a real device `[UNVERIFIED]`.

### TD-22 · Browser support `[INFERRED]`
`Array.prototype.findLastIndex` (`useTutorChat.ts`) needs Safari 15.4+/Chrome 97+; no `browserslist` is declared. **Resolution:** declare supported browsers; replace with a loop if older Safari matters.

### TD-23 · The mock hides real-world AI problems `[INFERRED]`
`TutorService` returns a single `Promise<TutorMessage>`. A real LLM needs streaming, abort, partial failure, token limits, latency budgets, moderation and prompt-injection defences. The interface may need to change (e.g. `AsyncIterable<string>`). **Resolution:** prototype the real service behind a server route before hardening the UI; keep replies labelled until grounded in verified content.

---

## Not found (checked and clean)

- No use of `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `any`, `@ts-ignore` or `@ts-expect-error` in `src`.
- No `TODO`/`FIXME`/`HACK` markers.
- No secrets or environment variables read anywhere.
- No giant components or duplicated exercise logic.
- TypeScript strict mode with `noUncheckedIndexedAccess`; `tsc --noEmit`, ESLint and `next build` all pass.

## Suggested order of attack

1. TD-02, TD-03, TD-04, TD-06, TD-12 (engines) + TD-17/18/19 cleanup: small, local, no new infrastructure.
2. TD-05 and TD-16: content pipeline with validation in CI.
3. TD-01, TD-07, TD-09, TD-13: resolved together by server-side progress (roadmap stage R4).
4. TD-10, TD-11, TD-14, TD-15: continuous, finishing before launch.
5. TD-23: when the real tutor is built.
