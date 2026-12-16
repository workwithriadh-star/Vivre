# VIVRE Development Roadmap

This roadmap is ordered by system dependencies and product value, not by a promise of dates. We are building the full Minimum Lovable Product in complete, production-minded slices.

## 0. Product foundation

**Goal:** Establish shared product and technical ground.

- [x] Create repository.
- [x] Record product direction.
- [x] Record architecture baseline.
- [x] Record architecture decisions.
- [x] Complete character bible.
- [x] Complete world and location bible v1 (`docs/WORLD-BIBLE.md`).
- [ ] Complete event and narrative bible.
- [ ] Agree final visual design system.
- [ ] Confirm app-store developer accounts and identifiers.

## 1. Mobile and project foundation

**Goal:** Establish the native iOS/Android application shell.

- [x] Create Expo + React Native app structure.
- [x] Set up Expo Router and four primary tabs.
- [x] Establish initial design tokens.
- [x] Add Inbox, Neighbourhood, Plans and Language screens.
- [x] Add individual and group conversation route.
- [x] Add conversation composer and local preview state.
- [x] Add environment variable template.
- [ ] Install dependencies and commit pnpm lockfile.
- [ ] Run Expo Doctor and TypeScript checks.
- [ ] Configure Expo development builds.
- [ ] Test on at least one iOS and one Android device.

## 2. Backend and identity

**Goal:** Establish secure user and world ownership.

- [x] Add Supabase client with secure mobile session storage.
- [x] Add email/password sign-in and sign-up screens.
- [x] Add initial Postgres schema and RLS migration file.
- [x] Add idempotent per-user world initialization function.
- [x] Add initial character definitions and conversation seeding.
- [x] Add private conversation Broadcast authorization policy.
- [x] Choose Primary and provision the dedicated VIVRE Supabase project.
- [ ] Initialize and link the Supabase CLI configuration.
- [x] Apply all five versioned database migrations to the dedicated project.
- [x] Verify structural RLS policies, RPC privileges, message trigger and migration history.
- [ ] Verify cross-user isolation with two test accounts.
- [ ] Verify Auth session persistence on iOS and Android.
- [ ] Add audit and operational logging.

**Live backend status (15 Dec 2026):** Dedicated project `cgqpatfmfrrdzmdtafui` is `ACTIVE_HEALTHY` in Frankfurt (`eu-central-1`) under Primary. All five migrations are applied and their filenames match the remote migration history. Seven public tables have RLS enabled; five character definitions are seeded; private conversation Broadcast authorization and the message trigger are active. The internal character-turn ledger also has RLS enabled with no direct client access. The privileged world initializer is stored in `app_private` behind an authenticated, invoker-mode public RPC. Structural checks confirm `anon` cannot execute it. Two-account isolation and real-device end-to-end tests are still pending. The mobile environment template contains the project URL and publishable key; copy it to `apps/mobile/.env` to connect a local build.

## 3. Social foundation

**Goal:** Build a messaging product people enjoy using.

- [x] Inbox and conversation list UI.
- [x] Individual and group conversation UI.
- [x] Local message composition and preview state.
- [x] Supabase conversation repository.
- [x] Durable message insert path in the mobile repository.
- [x] Private Realtime subscription path.
- [ ] Connect a local app build using `apps/mobile/.env` and verify it against the dedicated project.
- [ ] Verify message persistence across app restarts.
- [ ] Verify realtime delivery and reconnect recovery.
- [ ] Add robust read receipts and unread state.
- [ ] Add message pagination and attachment handling.
- [x] Build and deploy the authenticated character-reply Edge Function.
- [x] Add an idempotent character-turn ledger, bounded retries and per-user rate limiting.
- [x] Invoke character replies after message persistence and add a retry state in the chat UI.
- [ ] Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in Supabase Edge Function Secrets and run the first live dialogue test.
- [ ] Verify generated replies, duplicate suppression and Realtime delivery end to end.

## 4. Relationships, memory and world

**Goal:** Give conversations continuity and consequence.

- [ ] Complete the character bible, definitions and schedules.
- [ ] User-character relationship state.
- [ ] Character-character relationship state.
- [ ] Structured memory model.
- [ ] Relevant memory retrieval.
- [ ] Event definitions and instances.
- [ ] Event decisions and state transitions.
- [ ] Background worker and durable jobs.
- [ ] Catch-up summaries.

## 5. Neighbourhood and plans

**Goal:** Make the fictional community tangible.

- [ ] Neighbourhood map and location pages.
- [ ] Location-linked conversations.
- [ ] Event invitations.
- [ ] Plans calendar and statuses.
- [ ] Connected storyline content.
- [ ] Visual event and character experiences.

## 6. Language intelligence

**Goal:** Turn communication into measurable language growth.

- [ ] Language profile.
- [ ] Message analysis.
- [ ] Grammar and vocabulary observations.
- [ ] Naturalness and register feedback.
- [ ] Assistance ladder.
- [ ] Saved expressions.
- [ ] Reinforcement opportunities.
- [ ] Comparable speaking and communication assessments.

## 7. Voice experience

**Goal:** Make spoken communication natural and dependable.

- [ ] Audio recording and playback.
- [ ] Private audio storage.
- [ ] Incoming character voice notes.
- [ ] Outgoing user voice notes.
- [ ] Speech transcription.
- [ ] Live voice session.
- [ ] Call state and interruption handling.
- [ ] Call summaries and learning observations.
- [ ] Voice privacy and retention controls.

## 8. Full product systems

**Goal:** Complete the MLP experience.

- [ ] Push notifications and preferences.
- [ ] Offline cache and draft recovery.
- [ ] Account and privacy controls.
- [ ] Subscription entitlements.
- [ ] Usage budgets and cost reporting for model requests.
- [ ] Error monitoring and analytics.
- [ ] Accessibility and localization checks.
- [ ] App Store and Google Play release preparation.

## 9. Quality and launch

**Goal:** Validate that VIVRE is both lovable and educational.

- [ ] Character consistency evaluation.
- [ ] Group conversation evaluation.
- [ ] Memory and event continuity evaluation.
- [ ] French naturalness evaluation.
- [ ] Audio and latency evaluation.
- [ ] Security review.
- [ ] iOS and Android end-to-end testing.
- [ ] Closed beta.
- [ ] Learning outcome evaluation.
- [ ] Public launch readiness review.

## Working method

Implement vertically. Each feature should include:
- UX and interaction states.
- Domain model and contracts.
- Database changes where needed.
- Backend authorization and validation.
- Mobile implementation.
- Loading, empty, error and offline states.
- Tests and verification.

Do not mark a feature complete because its screen renders. It is complete when the full user journey works reliably.
