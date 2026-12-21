# Architecture

## The three layers

```
 content/  (data + types)  ──►  lib/  (pure logic)  ──►  components/ + app/  (UI)
```

1. **Content** (`src/content`): typed data only, no React. It is the only place learning text lives. `schema.ts` defines every shape (vocabulary, exercises, lessons, units, achievements, tutor content).
2. **Logic** (`src/lib`): pure TypeScript with no React and no DOM, so it is easy to test. XP, streaks, lesson state, answer checking, path unlocking, achievements and progress parsing all live here.
3. **UI** (`src/components`, `src/app`): renders what it is given. UI components never import placeholder content files directly; they receive content as props from server pages that read it through the repository.

Rule of thumb: if you are about to type a Luganda word into a component, it belongs in `src/content`.

## Data flow

```
Server page (app/**/page.tsx)
   └─ getContentRepository()  ──► units, lesson summaries, achievements, tutor content
        └─ passes plain data as props
Client view (DashboardView, PathView, LessonPlayer, ...)
   └─ useProgress()  ◄── ProgressProvider ◄── ProgressStore (localStorage today)
        └─ pure helpers from lib/ compute what to show
```

Server pages stay light: lessons are sent to client views as **summaries** (no exercise bodies). The lesson page is the only route that loads full exercises.

## Swap points for later integrations

| Concern | Interface | Today | To replace |
| --- | --- | --- | --- |
| Learning content | `ContentRepository` (`content/repository.ts`) | `LocalContentRepository` over the placeholder files | Add `SupabaseContentRepository`, change `getContentRepository()` |
| User progress | `ProgressStore` (`lib/progress-store.ts`) | `LocalStorageProgressStore` | Add a Supabase-backed store, change `getProgressStore()` |
| AI tutor | `TutorService` (`lib/tutor-service.ts`) | `MockTutorService` | Add a service that calls a server route, change `createTutorService()` |

All three are async, so remote implementations need no caller changes. Each has exactly one factory function where the choice is made.

## Progress model

`UserProgress` (`types/progress.ts`) holds total XP, the exercises that have already paid out, lessons completed (with best score and attempts), words learned, XP per day, streak state, and unlocked achievements. It is versioned (`version: 1`) and validated on load by `parseProgress`; corrupt or mismatched data falls back to the demo state instead of crashing.

## XP and completion rules (`lib/xp.ts`, `lib/completion.ts`)

- 10 XP per exercise, only the first time it is ever answered correctly.
- 20 XP lesson bonus, only the first time the lesson is finished.
- Replays pay 0 XP but still count as activity (streak, attempts, best score).
- XP is committed only when the lesson finishes. Leaving early saves nothing.
- `applyLessonCompletion` is a pure function: it returns new progress and a summary, and never mutates its input.

## Lesson flow

`lib/lesson-engine.ts` is a small reducer (`answering → feedback → complete`). Exercise components report only `correct: boolean`; `lib/answers.ts` holds the checking rules. The player commits the result once, when the final exercise is acknowledged. Locked lessons are blocked even if their URL is typed in.

## Streaks and dates

Dates are local-time `YYYY-MM-DD` keys (`lib/dates.ts`). Every function that needs "now" takes it as a parameter, which is what makes streak behaviour testable. A streak displays as 0 once a full day has been missed.

## Hydration safety

Progress lives in localStorage, which the server cannot see. `ProgressGate` renders a loading skeleton on both server and first client render, then shows real data after load, so there are no server/client mismatches. It also handles load errors and failed saves.

## Design system

Tokens live in `src/app/globals.css` (`@theme`): forest, ochre, cream and terracotta, each with deep and soft variants, plus the Bricolage Grotesque / Figtree fonts. Primitives are in `components/ui`. The woven-band pattern (`pattern-weave`) is the one decorative motif. The mascot is an inline SVG placeholder in `components/brand/Mascot.tsx`; replace its body with final art and keep the props.

## Accessibility

Semantic landmarks and a skip link; `aria-current` on navigation; native radio inputs for choices (arrow keys work); visible focus rings; `aria-live` regions for lesson feedback and the chat log; labelled progress bars; tap-based matching and sentence building (no drag required); reduced-motion respected. This has not been audited with real assistive technology.

## Testing

- `npm test`: pure logic (XP, replay rule, streaks, path unlocking, storage, tutor, content validation).
- `npm run test:ui`: component tests in jsdom for the full lesson flow and the tutor chat.
- `validateContent` (`content/validate.ts`) checks any content source for broken references; run it on the verified dataset.

## Trade-offs to know about

- Progress and XP are client-side and easy to edit. Fine for a demo; do not build competitive features on it without a server.
- Streaks use the device clock and timezone.
- One attempt per exercise; there is no retry or re-queue of missed exercises.
