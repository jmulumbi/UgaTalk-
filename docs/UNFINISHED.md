# Unfinished features and known limitations

## Required before this is a real product

- **Verified Luganda dataset.** Everything is placeholder. See [DATASET-MIGRATION.md](DATASET-MIGRATION.md).
- **Recorded audio.** Listening exercises show "Audio not yet recorded" and a sample transcript. The player works once an `AudioRef` has a real `src`, but this has only been tested with missing audio.
- **Authentication and accounts.** None. There is no user identity, so the dashboard says "Welcome back" with no name.
- **Database.** Supabase is prepared architecturally (repository and store interfaces, `.env.example`) but nothing is connected. Progress lives in one browser only.
- **Real AI tutor.** The tutor returns canned sample replies. A real version needs a server route that holds the API key, grounding in verified content, and guardrails so it never invents Luganda.
- **Final mascot art.** The crane is a simple SVG placeholder.

## Product gaps

- No settings screen. The daily goal exists in the data (default 50 XP) but cannot be changed.
- No onboarding or placement test; everyone starts at Lesson 1.
- No retry or re-queue of missed exercises inside a lesson (one attempt each).
- No "Leave lesson?" confirmation; the X button exits immediately and discards the run.
- The daily challenge ("finish one lesson today") gives no extra reward.
- No review or spaced repetition of words already learned.
- No saved tutor conversations; refreshing clears the chat.
- No profile name, avatar or sharing; no leaderboards or social features.
- The interface is English only and light theme only.
- No hearts or lives system, and no streak freeze.

## Technical gaps

- No end-to-end tests in a real browser (Playwright or similar). Component tests run in jsdom, which cannot judge layout, animation or touch behaviour.
- Not tested on physical phones or with screen readers. Do the manual checklist in the README.
- No offline support or PWA install.
- Progress is not synced between browser tabs; the last tab to save wins.
- XP and streaks are client-side and trivially editable; the streak follows the device clock.
- The lesson route is rendered on demand rather than pre-generated (`generateStaticParams` could be added).
- Fonts are loaded from Google at build time; self-host them if builds must work offline.
- No analytics, error reporting or rate limiting.
