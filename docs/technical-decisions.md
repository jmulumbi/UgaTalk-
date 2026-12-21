# UgaTalk: Technical Decisions and Trade-offs

Fourteen decisions that actually shaped the codebase, each checked against the source. Decisions 1–14 were made by the AI assistant and accepted by you (you approved the architecture plan and the stages). In an interview, say "we decided" or "the design chose", and be ready to explain the reasoning as your own understanding, not as your invention.

---

## 1. Three-layer separation with content as typed data

**Decision:** Learning content lives only in `src/content` (typed by `schema.ts`); pure logic in `src/lib`; UI in `src/components`/`src/app`.
**Context:** The brief says the Luganda dataset is unverified and must be replaceable without touching UI.
**Reasoning:** A single schema is the contract any future dataset (JSON, CMS, database) must meet.
**Benefits:** `grep` finds no content imports in components `[VERIFIED]`; the logic layer is testable without React; 97% line coverage there.
**Trade-offs:** Content types are compile-time only; no runtime validation of an external dataset except `validateContent` (tests only). Slight indirection for simple screens.
**Alternatives:** Inline strings in components (fast, unmaintainable); a CMS from day one (premature); JSON + Zod.
**Interview explanation:** "I separated what is taught from how it is rendered. The UI is a function of a typed content model, so replacing placeholder content with verified data is a data task, not a refactor. The weakness is that nothing validates content at runtime yet, which I'd add as a build-step check."

## 2. Repository / Store / Service interfaces with one factory each

**Decision:** `ContentRepository`, `ProgressStore`, `TutorService`, all async, each with a single `get…()`/`create…()` factory (`repository.ts:84`, `progress-store.ts:42`, `tutor-service.ts:35`).
**Context:** "Supabase-ready" and "AI integrated later" without building either now.
**Reasoning:** Dependency inversion at the three boundaries most likely to change.
**Benefits:** Swapping is a one-line change; tests inject fakes (the flaky tutor service in `tests/ui/tutor.test.tsx`); async signatures already match network calls.
**Trade-offs:** Speculative generality: async ceremony for synchronous data; interfaces were designed against one implementation, so they may not fit Supabase perfectly (e.g. pagination, partial updates, offline queues).
**Alternatives:** Call Supabase directly from components; a data-fetching library (TanStack Query) with query functions.
**Interview explanation:** "I put interfaces only where I expected change, not everywhere. They are cheap now and prevent a rewrite later. I'd validate them by writing the real Supabase implementation early; until then they are a hypothesis."

## 3. Server pages load content; client views load progress

**Decision:** Server components read content and pass plain props; client components read `localStorage` progress (`app/(app)/*/page.tsx` → `*View.tsx`).
**Context:** Content is static and server-safe; progress exists only in the browser.
**Reasoning:** Use the server where data is available, the client where it is not.
**Benefits:** Small client bundles (shared JS ≈ 103 kB, per-route 2.5–6.2 kB `[VERIFIED from build]`); `LessonSummary` avoids shipping exercises to screens that don't need them.
**Trade-offs:** The HTML has no personalised content (skeleton first); client components must tolerate loading; lesson answer keys are sent to the browser.
**Alternatives:** Cookies so the server can render personalised HTML; fully client-rendered SPA; `ssr: false` dynamic imports.
**Interview explanation:** "Because state is client-only, I used the server for the static part and the client for the dynamic part. That's the standard RSC split, and the cost is a loading state. With real accounts, progress would move server-side and the skeleton could disappear."

## 4. Progress in localStorage, versioned and validated

**Decision:** One JSON document under `ugatalk:progress:v1`, parsed through hand-written guards (`parseProgress`, `progress.ts:75`), with fallback to defaults.
**Context:** Brief requires localStorage demo persistence; no auth or database yet.
**Reasoning:** Simplest persistence that survives reloads; versioned key and validation make format changes survivable.
**Benefits:** Corrupt data cannot crash the app (tested); one place to migrate.
**Trade-offs:** Client-authoritative and tamperable (a 9,999,999 XP document is accepted `[VERIFIED]`); per-browser; silent data loss on corruption; last-tab-wins; hand-written parser can drift from the TypeScript type.
**Alternatives:** IndexedDB (larger, async-native), Zod schema (single source for type + validation), cookies, server session.
**Interview explanation:** "Treat anything from storage as untrusted input: I validate shape and fall back safely. I know it isn't secure: it's a demo store. The interface lets me move to a server store without touching callers."

## 5. Context + reducers, no state library

**Decision:** One Context (`ProgressProvider`) for global progress; `useReducer` for lesson and chat; `useState` locally. No Redux/Zustand.
**Context:** Brief: no unnecessary libraries. Only one piece of truly global state exists.
**Reasoning:** The state graph is small and mostly local.
**Benefits:** No dependency; reducers (`lessonReducer`, `chatReducer`) are pure and unit-tested.
**Trade-offs:** Any progress change re-renders all context consumers; the provider mixes loading, persistence and domain actions; `LessonSession` is coupled to the context.
**Alternatives:** Zustand with `persist` (less boilerplate); TanStack Query once progress is remote; `useSyncExternalStore` over the store.
**Interview explanation:** "I matched the tool to the problem. Global state is one document; everything else is local. If progress becomes server data with caching and refetching, I'd switch to a data-fetching library rather than grow the Context."

## 6. Pure functions with injected time

**Decision:** Domain logic is pure; "now" is a parameter (`registerActivity(streak, now)`, `applyLessonCompletion(…, now)`).
**Context:** Streaks and daily XP depend on the calendar, which makes tests flaky.
**Reasoning:** Determinism and immutability (`applyLessonCompletion` returns new objects; tested not to mutate input).
**Benefits:** Boundary cases (consecutive days, missed day) are trivial to test; logic ports unchanged to a server.
**Trade-offs:** Callers must remember to pass `now`; `ProgressGate` derives `now` via a hack (`useMemo` keyed on `progress`, `ProgressGate.tsx:25-26`), so the UI date goes stale past midnight.
**Alternatives:** Fake timers; reading `Date.now()` inline.
**Interview explanation:** "Time is a dependency, so I injected it. It's the same idea as injecting a clock into a service. The known gap is that the UI computes 'now' only when progress changes."

## 7. XP: first-correct-only per exercise, committed at lesson end

**Decision:** 10 XP per exercise the first time it is ever correct, 20 XP once per lesson; replays pay nothing; nothing is saved until the lesson finishes (`computeXpAward`, `xp.ts:22`; `LessonPlayer.tsx:58-61`).
**Context:** Brief: do not pay XP again on replay.
**Reasoning:** Track *which exercises have paid* (not just which lessons are done) so partial runs and improved retries are handled correctly.
**Benefits:** Exploit-resistant on the client; fully unit-tested; a ref guard prevents double-commit.
**Trade-offs:** Quitting mid-lesson loses everything; **a lesson with every answer wrong still completes, pays 20 XP and unlocks the next lesson** `[VERIFIED by probe]`; wrong answers are not recorded.
**Alternatives:** Pass threshold (e.g. ≥ 70%) to unlock; requeue wrong answers until correct; award XP per answer; server-side ledger.
**Interview explanation:** "The idempotency rule is the core: XP is keyed by exercise id, so the same action cannot pay twice. In production I'd enforce it with a unique constraint on an XP ledger rather than trusting the client. I'd also revisit whether completing with 0% should unlock progress."

## 8. Lesson engine as a reducer; exercises report only `correct: boolean`

**Decision:** `lessonReducer` (`lesson-engine.ts:21`) governs `answering → feedback → complete`; exercise components own their local UI state and call `onSubmit(correct)`; checking rules live in `lib/answers.ts`.
**Context:** Four exercise types with different interactions but identical lifecycle.
**Reasoning:** Separate lifecycle (reducer) from interaction (components) from correctness (pure functions).
**Benefits:** New exercise type = schema variant + component + checker + one `switch` case; checkers are tested without a DOM; stale or double submits are ignored by the reducer.
**Trade-offs:** Correctness is decided in the browser (needs answer keys client-side); the engine forgets *what* the learner answered, which blocks analytics.
**Alternatives:** Each exercise as its own state machine; server-side answer checking; XState.
**Interview explanation:** "A reducer makes the lesson a state machine whose transitions are testable. The components are deliberately dumb: they translate taps into a boolean. For real assessment I'd move checking to the server."

## 9. Discriminated-union exercise schema with exhaustive `switch`

**Decision:** `Exercise` is a union keyed by `type` (`schema.ts`); `ExerciseView`, `getCorrectAnswerText` and `validateExercise` switch on it.
**Context:** Different exercises need different fields.
**Reasoning:** TypeScript narrows each branch, so illegal states (a matching exercise with `choices`) cannot be constructed.
**Benefits:** Compiler flags unhandled new types (functions have no default branch); no runtime type checks in components.
**Trade-offs:** Adding a type touches several files; the union is not validated at runtime when data arrives from outside.
**Alternatives:** One generic exercise with optional fields; class hierarchy; JSON schema + generated types.
**Interview explanation:** "A discriminated union moves correctness from runtime checks to compile time. The `switch` without `default` makes the compiler enforce exhaustiveness."

## 10. Placeholder content with an explicit `verified` flag

**Decision:** All content is `[Luganda term 07]`-style placeholder with `verified: false`; the UI shows "Sample content" from that flag; the lessons are *generated* by a builder (`lessons.placeholder.ts`).
**Context:** The dataset is unverified; the product must not state invented Luganda.
**Reasoning:** Make "unverified" a first-class, visible property, and make the app fully exercisable now.
**Benefits:** Honest by construction; badges vanish automatically when real data is flagged verified; tutor replies are all labelled `[Sample reply]`.
**Trade-offs:** The generator and its `idOf`/`choices` helpers are fragile and throw-away; tests hard-code placeholder facts (10 lessons, 70 XP); `Unit.verified` is never read; the flag is only a UI label, not an enforced rule.
**Alternatives:** Hand-written lessons in English only; real-looking fake Luganda (rejected: unsafe).
**Interview explanation:** "I treated content correctness as a data-quality property with a type-level flag. In a real system that would be a database constraint so unverified rows can never be published."

## 11. CSS-first Tailwind v4 tokens and hand-built primitives

**Decision:** Palette/fonts/animations in `@theme` (`globals.css:4`); primitives in `components/ui`; no component library.
**Context:** "No unnecessary libraries"; a distinct visual identity.
**Reasoning:** Tokens give one source of truth; a small primitive set is enough for five screens.
**Benefits:** Zero UI dependencies; consistent contrast (the main text, button and badge pairs I measured are all ≥ 4.5:1 `[VERIFIED]`; not every combination was measured).
**Trade-offs:** No modal, popover, tabs or form controls; each new complex widget must be built accessibly by hand; `Badge` tone `warning` (3.05:1) fails AA and is unused.
**Alternatives:** shadcn/ui + Radix; Tailwind v3 config; CSS Modules.
**Interview explanation:** "I chose tokens over magic values and primitives over a kit because the surface area was small. When the UI needs dialogs or menus I would adopt Radix rather than re-implement focus management."

## 12. Accessibility-first interaction patterns

**Decision:** Native radio inputs for choices (`ChoiceList`), tap-select matching and tile-tapping sentences (no drag), skip link, `aria-current`, `aria-live` feedback and chat log, focus moved to the Continue button, reduced-motion CSS.
**Context:** Brief required accessible controls; drag-and-drop is hard to make accessible.
**Reasoning:** Prefer native semantics; avoid pointer-only interactions.
**Benefits:** Arrow-key navigation and screen-reader semantics for free; works on touch.
**Trade-offs:** Tap-matching is less "playful"; no automated a11y testing; **never tested with a real screen reader** `[UNVERIFIED]`.
**Alternatives:** `dnd-kit` with keyboard sensors; ARIA-heavy custom radios.
**Interview explanation:** "Native elements beat ARIA. I'll say what I verified (contrast, roles in Testing Library queries) and what I haven't (real assistive tech)."

## 13. Hydration-safe loading via a render-prop gate

**Decision:** `ProgressGate` renders a skeleton on the server and first client render, then calls `children(progress, now)` after `localStorage` is read (`ProgressGate.tsx:23`).
**Context:** The server cannot read `localStorage`; reading it during render would cause hydration mismatches.
**Reasoning:** Make server and first client render identical, then swap.
**Benefits:** No mismatch warnings; one place handles loading, load-error and save-failure UI.
**Trade-offs:** Flash of skeleton on every screen; render-prop API is slightly awkward; stale-`now` issue; an `eslint-disable` for exhaustive-deps.
**Alternatives:** `useSyncExternalStore` with a server snapshot; cookie-backed state; `next/dynamic` with `ssr: false`.
**Interview explanation:** "Hydration requires server and client first paints to match. Since client-only data can't be on the server, I render a placeholder first. I know `useSyncExternalStore` is the more idiomatic fix."

## 14. Tutor boundary with stale-reply protection; lightweight test stack

**Decision (a):** `TutorChat` depends on `TutorService`; `useTutorChat` uses a monotonically increasing `ticket` ref to discard replies after "New chat" or unmount (`useTutorChat.ts`).
**Decision (b):** Tests use Node's built-in runner via `tsx` (logic) and jsdom + Testing Library (UI), not Jest/Vitest/Playwright.
**Context:** The real AI will be slow, fallible and server-side; the brief limited dependencies.
**Reasoning:** Async UI needs explicit handling of races; test tooling should add as little as possible.
**Benefits:** The race is covered by a test (reply arriving after reset is ignored); no framework config; fast runs.
**Trade-offs:** No streaming support in the interface (`Promise<TutorMessage>`); jsdom cannot assess layout, touch or real focus behaviour; `tests/ui/setup.ts` hand-defines browser globals; no E2E.
**Alternatives:** AI SDK's `useChat` with streaming; Vitest; Playwright for E2E.
**Interview explanation:** "Any async UI has the problem of responses arriving after the context changed. I solved it with a request ticket, the same idea as `AbortController` or a request id. For the real tutor I'd change the interface to stream tokens and add abort."
