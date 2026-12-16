# VIVRE Development Roadmap

This roadmap is ordered by system dependencies and product value, not by a promise of dates. We are building the full Minimum Lovable Product in connected, production-minded slices.

## 0. Product foundation

**Goal:** Establish shared product and technical ground.

- [x] Create repository.
- [x] Record product direction.
- [x] Record architecture baseline.
- [x] Record architecture decisions.
- [x] Complete character bible v1.
- [x] Complete world and location bible v1 (docs/WORLD-BIBLE.md).
- [ ] Define event lifecycle and narrative rules (docs/EVENT-SYSTEM.md).
- [ ] Decide how the user first joins the existing social circle.
- [ ] Agree final visual design system.
- [ ] Confirm app-store developer accounts and identifiers.

## 1. Mobile and project foundation

**Goal:** Establish the native iOS/Android application shell.

- [x] Create Expo + React Native app structure.
- [x] Set up Expo Router and four primary tabs.
- [x] Establish initial design tokens.
- [x] Add Inbox, Neighbourhood, Plans and Language screens.
- [x] Add individual and group conversation routes.
- [x] Add conversation composer and local preview state.
- [x] Add environment variable template.
- [x] Install dependencies and commit pnpm lockfile.
- [ ] Run Expo Doctor and TypeScript checks after the latest location-screen changes.
- [ ] Configure Expo development builds.
- [ ] Test on at least one iOS and one Android device.

## 2. Backend and identity

**Goal:** Establish secure user and world ownership.

- [x] Add Supabase client with secure mobile session storage.
- [x] Add email/password sign-in and sign-up screens.
- [x] Add initial Postgres schema and RLS migration files.
- [x] Add idempotent per-user world initialization function.
- [x] Add initial character definitions and conversation seeding.
- [x] Add private conversation Broadcast authorization policy.
- [x] Provision the dedicated VIVRE Supabase project in Primary.
- [x] Apply all eight versioned database migrations to the dedicated project.
- [x] Verify structural RLS policies, RPC privileges, message trigger and migration history.
- [ ] Verify cross-user isolation with two test accounts.
- [ ] Verify Auth session persistence on iOS and Android.
- [ ] Add audit and operational logging.

**Backend status (16 Dec 2026):** Dedicated project cgqpatfmfrrdzmdtafui is ACTIVE_HEALTHY in Frankfurt (eu-central-1) under Primary. All eight migrations are applied. Seven public tables have RLS enabled; five character definitions are seeded; private conversation Broadcast authorization and the message trigger are active. The internal character-turn ledger has RLS enabled with no direct client access. The privileged world initializer is stored in app_private behind an authenticated, invoker-mode public RPC. Structural checks confirm anon cannot execute it. Two-account isolation and real-device end-to-end tests remain pending.

## 3. Social conversation foundation

**Goal:** Make French conversations feel natural, reliable and worth returning to.

- [x] Inbox and conversation list UI.
- [x] Individual and group conversation UI.
- [x] Supabase conversation repository.
- [x] Persist user messages before requesting character replies.
- [x] Private Realtime subscription path.
- [x] Authenticated character-reply Edge Function deployed.
- [x] Cloudflare Workers AI secrets configured server-side.
- [x] Verify first live direct conversation and mandatory character reply.
- [x] Add an idempotent character-turn ledger, bounded attempts and per-user rate limiting.
- [x] Add character typing/status broadcasts and reply delivery UI.
- [ ] Verify persistence across app restarts and reconnect recovery.
- [ ] Verify duplicate suppression and Realtime delivery end to end.
- [ ] Verify group conversation behaviour.
- [ ] Add robust read receipts and unread state.
- [ ] Add message pagination and attachment handling.

**Current dialogue boundary:** Direct conversations require one character reply. Group conversations can produce one or two character replies, with silence permitted where appropriate. Long-term memory writing, event-triggered dialogue and durable job recovery are not yet complete.

## 4. World, relationships and events

**Goal:** Make the social world coherent behind the user-facing experience.

- [x] Define the initial fictional setting and five recurring locations.
- [x] Add basic static place detail screens.
- [ ] Design the event lifecycle: proposal, invitation, response, participation, outcome and follow-up.
- [ ] Define which events are user-visible and how they appear in Plans.
- [ ] Define how place, activity, event and character context connect.
- [ ] Implement persistent user-character relationship state.
- [ ] Implement character-character relationship state.
- [ ] Implement structured memory and relevant retrieval.
- [ ] Implement durable background jobs, retries and recovery before relying on autonomous progression.
- [ ] Implement bounded world progression and catch-up summaries.
- [ ] Connect Neighbourhood discovery to real event and character state.
- [ ] Connect Plans to persisted invitations, commitments and outcomes.

**Important:** Neighbourhood and Plans are user-facing discovery and social-calendar surfaces. The simulation, character schedules and event transitions operate behind the scenes. Do not turn these tabs into world-management dashboards.

## 5. French learning intelligence

**Goal:** Make social participation produce measurable language growth without breaking immersion.

- [ ] Define the user language profile and initial level.
- [ ] Track communication observations with source-message references.
- [ ] Identify recurring grammar and vocabulary gaps.
- [ ] Evaluate naturalness, register and conversational appropriateness.
- [ ] Adapt question complexity and conversational challenge to demonstrated ability.
- [ ] Add optional contextual hints and useful expressions.
- [ ] Add read-aloud practice for pronunciation, rhythm and intonation.
- [ ] Add saved expressions and spaced reinforcement.
- [ ] Add comparable speaking and communication assessments.
- [ ] Design feedback presentation so it does not interrupt ordinary conversation.

## 6. Voice experience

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

## 7. Full product systems

**Goal:** Complete the MLP experience.

- [ ] Push notifications and preferences.
- [ ] Offline cache and draft recovery.
- [ ] Account and privacy controls.
- [ ] Subscription entitlements.
- [ ] Usage budgets and cost reporting for model requests.
- [ ] Error monitoring and analytics.
- [ ] Accessibility and localization checks.
- [ ] App Store and Google Play release preparation.

## 8. Quality and launch

**Goal:** Validate that VIVRE is both socially engaging and educational.

- [ ] Character consistency evaluation.
- [ ] Group conversation evaluation.
- [ ] Memory and event continuity evaluation.
- [ ] French naturalness and challenge-quality evaluation.
- [ ] Audio and latency evaluation.
- [ ] Security review and two-account isolation tests.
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
