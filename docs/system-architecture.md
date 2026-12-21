# UgaTalk: System Architecture (as built)

Everything here was checked against the source. Tags: `[VERIFIED]`, `[INFERRED]`, `[UNVERIFIED]`. This is the authoritative architecture document; `docs/ARCHITECTURE.md` is an earlier, shorter summary.

## 1. One-paragraph summary

UgaTalk is a **frontend-only** Next.js 15 (App Router) application. There is **no backend, no database, no authentication and no network I/O** `[VERIFIED: grep found zero fetch(), process.env, route.ts or "use server"]`. The Next.js server does only two things: render React Server Components, and read learning content from TypeScript files in the repository. All user state lives in the browser's `localStorage`. The AI tutor is a mock.

## 2. Architecture diagram

```mermaid
flowchart TB
  subgraph Build["Repository (build/deploy time)"]
    CONTENT["src/content/*.placeholder.ts<br/>schema.ts types"]
  end

  subgraph Server["Next.js server (RSC rendering only)"]
    REPO["ContentRepository<br/>getContentRepository()"]
    PAGES["Server pages<br/>app/(app)/*/page.tsx<br/>app/lesson/[id]/page.tsx<br/>app/layout.tsx"]
  end

  subgraph Browser["Browser"]
    PROV["ProgressProvider (Context)<br/>components/providers"]
    GATE["ProgressGate (loading/error)"]
    VIEWS["Client views<br/>Dashboard / Path / Profile<br/>LessonPlayer / TutorChat"]
    LOGIC["Pure logic: src/lib/*<br/>xp, streak, completion, path,<br/>lesson-engine, answers"]
    STORE["ProgressStore<br/>LocalStorageProgressStore"]
    LS[("localStorage<br/>ugatalk:progress:v1")]
    TUT["TutorService<br/>MockTutorService"]
  end

  CONTENT --> REPO --> PAGES
  PAGES -- "props (plain data)" --> VIEWS
  PAGES -- "achievements prop" --> PROV
  PROV <--> STORE <--> LS
  PROV --> GATE --> VIEWS
  VIEWS --> LOGIC
  PROV --> LOGIC
  VIEWS --> TUT

  FUTURE1["(not built) Supabase / API"]:::future
  FUTURE2["(not built) AI backend route"]:::future
  REPO -. "swap" .-> FUTURE1
  STORE -. "swap" .-> FUTURE1
  TUT -. "swap" .-> FUTURE2
  classDef future stroke-dasharray: 5 5,color:#888
```

## 3. Frontend architecture

**Layers** (`[VERIFIED]` no component imports a content data file or the repository; only `app/**/page.tsx` and `app/layout.tsx` do):

| Layer | Location | Rule |
| --- | --- | --- |
| Content | `src/content` | Typed data. No React. `schema.ts` is the contract |
| Logic | `src/lib`, `src/types` | Pure functions. No React/DOM. "Now" is injected |
| State glue | `src/hooks`, `components/providers` | Context + reducers |
| UI | `src/components`, `src/app` | Renders props; no learning text |

**Server vs client components.** 20 files carry `"use client"` `[VERIFIED]`: every view that reads progress or holds interactive state (`DashboardView`, `PathView`, `ProfileView`, `LessonPlayer`, all exercise components, `TutorChat`, providers, hooks, `NavLink`, `error.tsx`). Everything under `src/app` except `error.tsx` is a server component. Pattern: **server page fetches content → passes plain props → client view reads progress.**

**Styling.** Tailwind 4 with tokens in `src/app/globals.css` (`@theme`, line 4) and one custom utility `pattern-weave` (line 57). Fonts via `next/font/google` in `app/layout.tsx`.

## 4. Backend architecture

None `[VERIFIED]`. Consequences: no server-side validation, no authorisation, no trusted record of XP, no rate limiting. The server never receives user data.

## 5. Routing and navigation

| Route | File | Render mode (from `next build`) | Notes |
| --- | --- | --- | --- |
| `/` | `app/page.tsx` | static | `redirect("/dashboard")` (HTTP 307) |
| `/dashboard` | `app/(app)/dashboard/page.tsx` | static | content props + client view |
| `/path` | `app/(app)/path/page.tsx` | static | |
| `/profile` | `app/(app)/profile/page.tsx` | static | |
| `/tutor` | `app/(app)/tutor/page.tsx` | static | |
| `/lesson/[id]` | `app/lesson/[id]/page.tsx` | **dynamic** (`ƒ`) | no `generateStaticParams`; outside `(app)`, so no nav shell |
| unknown / unknown lesson | `app/not-found.tsx` | | `notFound()` at `lesson/[id]/page.tsx:9` |

- `(app)` is a **route group**: it adds `AppShell` (sidebar ≥ `md`, bottom bar below) without changing URLs.
- Navigation items come from one array: `src/lib/nav.ts`.
- **Lock enforcement is client-side** (`LessonPlayer.tsx:34`): the server happily sends any lesson's full content for any URL `[VERIFIED by design]`.

## 6. Component organisation

`ui/` primitives → `layout/` shell → feature folders (`dashboard/`, `path/`, `lesson/`, `tutor/`, `profile/`) → `providers/`. Largest component is `LessonPlayer.tsx` at 103 lines `[VERIFIED]`; there are no giant components. Coupling to watch: `LessonSession` calls `useProgress()` directly, so it cannot be tested without a provider.

## 7. State management

| Kind | Mechanism | Where |
| --- | --- | --- |
| Static content | Server → props | `app/**/page.tsx` |
| User progress (global) | React Context + one mutable ref | `ProgressProvider.tsx:22` |
| Lesson run | `useReducer(lessonReducer)` | `LessonPlayer.tsx:51` |
| Chat | `useReducer(chatReducer)` | `hooks/useTutorChat.ts:9` |
| Widget-local (selection, tiles, input) | `useState` | exercise components, `Composer` |

No Redux/Zustand/React Query. The Context value is replaced on every progress change, so all consumers re-render; acceptable at this size `[INFERRED]`.

## 8. Data flow

Content flows one way: files → repository → server page → props. Progress flows in a loop: `localStorage` → `parseProgress` → provider → views; completing a lesson runs a pure function, replaces provider state, and writes back. Details in §14.

## 9. Content management

- Source of truth: TypeScript arrays in `src/content/*.placeholder.ts`, typed by `schema.ts`.
- Access: only through `ContentRepository` (`content/repository.ts`); `getContentRepository()` (line 84) is the one place to swap implementations.
- `validateContent` (`content/validate.ts:4`) checks references and answer keys, but **only the tests call it**; nothing runs it at build or startup `[VERIFIED]`.
- All placeholder items carry `verified: false`; the UI reads that flag in three places (`LessonNode`, `ContinueCard`, `ExerciseView`) to show "Sample content". `Unit.verified` is never read.

## 10. Authentication and authorisation

Not implemented. There is no user identity, so "Welcome back" has no name, and progress is per browser.

## 11. Persistence

`LocalStorageProgressStore` (`lib/progress-store.ts:13`), key `ugatalk:progress:v1`. `load()` parses JSON → `parseProgress` (`lib/progress.ts:75`) → falls back to `createDefaultProgress` on any failure. `save()` is a `setItem` of the whole document on every change. No database.

## 12. API integrations

None. `TutorService` is the designed seam; `createTutorService()` (`lib/tutor-service.ts:35`) returns `MockTutorService` (line 11), which waits 600 ms and returns a canned reply. `.env.example` reserves `TUTOR_API_KEY` but nothing reads it.

## 13. Cross-cutting concerns

**Error handling**

| Failure | Handling | Gap |
| --- | --- | --- |
| localStorage unreadable/corrupt | silent fallback to demo state | corruption is silently discarded; the user loses progress without being told |
| localStorage write fails | `saveFailed` flag → warning card (`ProgressGate`) | progress is lost on tab close; no retry |
| Render error in `(app)` routes | `app/(app)/error.tsx` → `ErrorState` | **`/lesson/[id]` has no error boundary** `[VERIFIED]` |
| Unknown lesson | `notFound()` | |
| Tutor failure | inline `ErrorState` + retry | only reachable with a failing service; the mock never fails |
| Logging/monitoring | none (0 `console.*`, no reporting tool) | |

**Validation**

| Where | What |
| --- | --- |
| `parseProgress` | shape/type guards on stored progress; does **not** check ranges or cross-field consistency (a 9,999,999 XP document is accepted `[VERIFIED by probe]`) |
| `validateContent` | referential integrity of content; tests only |
| `normalizeInput` (`lib/tutor-chat.ts`) | trim, collapse whitespace, 500-char cap |
| Content types | compile-time only; no runtime schema validation |

**Security (current posture).** Attack surface is tiny because nothing talks to a server: no `dangerouslySetInnerHTML`/`innerHTML`/`eval` `[VERIFIED]`; React escapes all rendered text; no secrets in code. Weak points: progress is **client-authoritative and editable** in DevTools; **answer keys ship to the browser** (the lesson page serialises `correctChoiceId`/`correctOrder` into the RSC payload); no security headers or CSP in `next.config.ts`; `npm audit` reports 2 vulnerabilities (PostCSS nested inside `next`; fix is a major upgrade to Next 16, see `technical-debt.md`).

**Testing**

| Suite | Count | Scope |
| --- | --- | --- |
| `src/lib/*.test.ts` (`node:test` via `tsx`) | 46 | logic: 97.44% lines, 89.04% branches, 86.59% functions |
| `tests/ui/*.test.tsx` (jsdom + Testing Library) | 10 | full lesson flow, replay rule, lock, corrupt storage, tutor chat |
| E2E in a real browser, accessibility, visual, performance | 0 | |

No coverage is measured for UI components. Untested: `DashboardView`, `PathView`, `ProfileView`, nav, `Matching` wrong-pair path, `Listening` with real audio, `ProgressProvider` save-failure, `ResetDemo`.

**Deployment.** Not deployed `[UNVERIFIED]`. `next build` passes (verified with mocked fonts), `next start` served all routes correctly. Build needs network for Google Fonts, or `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`. No CI configuration exists.

## 14. Traced examples (real code)

### 14.1 User opens a lesson

```mermaid
sequenceDiagram
  participant U as User
  participant N as LessonNode (Link)
  participant S as LessonPage (server)
  participant R as ContentRepository
  participant P as ProgressProvider
  participant G as ProgressGate
  participant L as LessonSession
  U->>N: click available lesson
  N->>S: GET /lesson/lesson-01
  S->>R: Promise.all(getLesson, getLessonSummaries, getAchievements)
  R-->>S: lesson (with exercises), ids, achievements
  S-->>U: HTML: skeleton + RSC payload (lesson props)
  Note over P: root layout already fetched achievements (app/layout.tsx:21)
  P->>P: useEffect → store.load() → parseProgress or createDefaultProgress
  P-->>G: status "ready", progress
  G->>G: getLessonStatuses(order, progress)[id]
  alt status is locked
    G-->>U: EmptyState "This lesson is locked"
  else
    G->>L: render LessonSession
    L-->>U: first ExerciseView (key = exercise.id)
  end
```

Steps with references:
1. `components/path/LessonNode.tsx` renders `<Link href="/lesson/{id}">` for available/completed lessons; locked ones are a non-link `div`.
2. `src/app/lesson/[id]/page.tsx:5` awaits `params` (a Promise in Next 15), loads the lesson, summaries and achievements in parallel, calls `notFound()` if missing (line 9), and derives `nextLessonId` from the ordered ids.
3. `app/layout.tsx:21` (async) has already loaded achievements and mounted `ProgressProvider`.
4. In the browser `ProgressProvider` (`useEffect`, line ~40) calls `getProgressStore().load()`; the server-rendered HTML contains only the loading skeleton from `ProgressGate`.
5. `LessonPlayer` (`LessonPlayer.tsx:29`) calls `getLessonStatuses` (line 34) (`lib/path.ts:7`); `locked` blocks play even if the URL is typed.
6. `LessonSession` (line 51) initialises `useReducer(lessonReducer, undefined, createLessonState)` and renders `ExerciseView` (`ExerciseView.tsx:17`), a `switch` over `exercise.type`.

### 14.2 User submits an answer (multiple choice)

1. User picks a radio in `ChoiceList` (local `selected` state) and clicks `CheckButton`.
2. `ChoiceList.tsx:46` calls `onSubmit(selected === correctChoiceId)`.
3. `LessonPlayer.tsx:94` turns it into `dispatch({ type: "answer", exerciseId, correct })`.
4. `lessonReducer` (`lib/lesson-engine.ts:21`): only acts in phase `answering`; sets `phase: "feedback"`, `lastCorrect`, and adds the id to `correctIds` if correct. Second submits are ignored (tested).
5. Re-render: `ExerciseView` gets `locked`; `ChoiceList` wraps radios in `<fieldset disabled>` and highlights correct/wrong; `FeedbackBar` mounts inside an `aria-live="polite"` container and focuses its button. For a wrong answer it shows `getCorrectAnswerText` (`lib/answers.ts:25`).
6. **Nothing is persisted yet.** Matching (`Matching.tsx:53` `pickRight`) and sentences (`SentenceBuilder.tsx:48`) follow the same path with `isPairCorrect`/`isSentenceCorrect`. Matching reports once the board is complete, `correct = no wrong pairing`.

### 14.3 User completes a lesson and receives XP

```mermaid
sequenceDiagram
  participant F as FeedbackBar
  participant L as LessonSession
  participant P as ProgressProvider
  participant C as applyLessonCompletion
  participant S as LocalStorageProgressStore
  F->>L: onContinue (last exercise)
  L->>L: committed.current guard (LessonPlayer.tsx:61)
  L->>P: completeLesson(lesson, correctIds)
  P->>C: (latest progress, lesson, ids, achievements, new Date())
  C->>C: computeXpAward, registerActivity, findNewAchievements
  C-->>P: {progress, summary}
  P->>P: commit(): ref + setProgress
  P-)S: save(progress) (async)
  S->>S: localStorage.setItem(key, JSON)
  P-->>L: summary
  L->>L: setSummary; dispatch next → phase "complete"
  L-->>F: LessonComplete shows +XP, streak, achievements
```

Key rules (`[VERIFIED]` by unit and UI tests): 10 XP per exercise only if its id is not already in `completedExerciseIds` (`lib/xp.ts:22`); 20 XP bonus only when `progress.lessons[lesson.id]` is undefined; replay yields +0 but increments `attempts` and calls `registerActivity` (`lib/streak.ts:5`); `learnedVocabIds` is extended only on first completion; achievements are evaluated on the *updated* progress.

**Subtle points:** the `useRef` guard prevents a double commit on rapid clicks; `commit` updates the ref synchronously so back-to-back completions never read stale state; the save is fire-and-forget (`.catch(() => setSaveFailed(true))`).
