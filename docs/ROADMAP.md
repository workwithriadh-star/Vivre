# VIVRE Development Roadmap

This roadmap is ordered by system dependencies and product value, not by a promise of dates. We are building the full Minimum Lovable Product in complete, production-minded slices.

## 0. Product foundation

**Goal:** Establish shared product and technical ground.

- [x] Create repository.
- [x] Record product direction.
- [x] Record architecture baseline.
- [x] Record architecture decisions.
- [ ] Complete character bible.
- [ ] Complete world and location bible.
- [ ] Complete event and narrative bible.
- [ ] Agree visual design system.
- [ ] Confirm app identifiers and developer accounts.

## 1. Mobile and project foundation

**Goal:** Get a clean iOS/Android application running on real devices.

- [ ] Install dependencies and commit lockfile.
- [ ] Verify Expo SDK and native package compatibility.
- [ ] Configure Expo development builds.
- [ ] Configure app identifiers, schemes and splash screen.
- [ ] Establish navigation and design tokens.
- [ ] Add environment validation.
- [ ] Add CI checks and formatting.
- [ ] Test on at least one iOS and one Android device.

## 2. Backend and identity

**Goal:** Establish secure user and world ownership.

- [ ] Create development Supabase project.
- [ ] Configure authentication.
- [ ] Create initial database migration.
- [ ] Add RLS policies and security tests.
- [ ] Implement API authentication and validation.
- [ ] Create one isolated world instance per user.
- [ ] Add audit and operational logging.

## 3. Social foundation

**Goal:** Build a messaging product people enjoy using.

- [ ] Inbox and conversation list.
- [ ] Individual conversations.
- [ ] Group conversations.
- [ ] Durable message storage.
- [ ] Realtime delivery and reconnect recovery.
- [ ] Message status and read state.
- [ ] Character profiles and seeded conversations.
- [ ] Character dialogue adapter.

## 4. Relationships, memory and world

**Goal:** Give conversations continuity and consequence.

- [ ] Character definitions and schedules.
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
- [ ] Usage budgets and cost reporting.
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
