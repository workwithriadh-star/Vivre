# Architecture Decision Records

This file records decisions that affect product and technical direction. Amend a decision with context rather than silently changing implementation assumptions.

## ADR-001: Native cross-platform mobile application

**Status:** Accepted  
**Decision:** Build for iOS and Android from one Expo + React Native codebase.

**Reasoning:** The product is messaging- and voice-centric and belongs on the user's home screen. A shared React Native codebase provides native device capabilities while keeping implementation manageable for a small team.

**Consequences:** Native development builds, device testing and platform-specific QA are required. A responsive website is not the primary product.

## ADR-002: Hybrid visual identity

**Status:** Accepted  
**Decision:** Use a familiar, compact messaging interface alongside richer visual discovery and event screens.

**Reasoning:** Messaging must be fast and recognizable; Neighbourhood and Plans should make the social world tangible and easy to explore.

**Consequences:** Two visual presentation modes share one design system and navigation model.

## ADR-003: Expo SDK baseline

**Status:** Accepted  
**Decision:** Begin on stable Expo SDK 58, with SDK-compatible React Native and native package versions. Do not start on SDK 59 prerelease.

**Reasoning:** Prefer a stable SDK line and avoid unnecessary early adoption risk. Revisit after the project is running and the Expo compatibility matrix is checked.

**Consequences:** Install Expo-managed native packages with the Expo installer, keep the lockfile, and run Expo Doctor after changes.

## ADR-004: Use the existing Supabase backend for the MLP

**Status:** Accepted  
**Decision:** Use Supabase Auth, PostgreSQL, RLS, Realtime and Edge Functions as the current backend. Do not introduce a separate Fastify API or Node worker unless a demonstrated requirement justifies it.

**Reasoning:** The team is small and the current Supabase implementation already supports authentication, persistence, protected functions and realtime messaging. A second backend would add operational work before it adds user value.

**Consequences:** Keep domain logic modular within the existing backend. Durable background processing is still required before the product relies on unattended event progression. Evaluate the simplest reliable queue/worker option when implementing that capability.

## ADR-005: PostgreSQL as source of truth

**Status:** Accepted  
**Decision:** Persist messages, relationships, events, memories and world state in PostgreSQL. Use Realtime for delivery, not persistence.

**Reasoning:** Reconnection, auditability and reliable narrative continuity require durable state.

**Consequences:** Messages and important event mutations are saved before broadcast. Client state is a cache.

## ADR-006: AI proposes; application validates

**Status:** Accepted  
**Decision:** AI can produce dialogue and structured proposed actions, but application services validate and persist state changes.

**Reasoning:** Unrestricted AI database access would make world state difficult to secure, test and debug.

**Consequences:** Domain commands, schemas, validation and idempotency are mandatory.

## ADR-007: Each user owns an isolated world

**Status:** Accepted  
**Decision:** Character definitions may be shared, but character instances, relationships, event history, memories and conversations are scoped to a user's world.

**Reasoning:** The same character can have a different relationship history with every learner.

**Consequences:** Every query and storage policy must enforce world ownership.

## ADR-008: Separate social dialogue from language analysis

**Status:** Accepted  
**Decision:** The character responds to meaning and context first. Language analysis runs separately and provides optional feedback.

**Reasoning:** Frequent correction would break social immersion.

**Consequences:** Learning observations are linked to source messages and delivered independently.

## ADR-009: Event-driven, bounded world progression

**Status:** Accepted  
**Decision:** Use authored event templates, scheduled progression and bounded AI improvisation rather than continuous autonomous simulation.

**Reasoning:** This improves consistency, cost control and recoverability while preserving a feeling of a living social world.

**Consequences:** Event state transitions are explicit and idempotent. No absence penalties. Background activity exists to create believable conversations and opportunities, not to expose simulation mechanics to the user.

## ADR-010: Replaceable AI providers

**Status:** Accepted  
**Decision:** All model, transcription and speech capabilities are accessed through provider adapters.

**Reasoning:** Model capability, quality, price and availability change.

**Consequences:** Provider-specific types stay out of domain logic. Configuration selects providers per capability.

## ADR-011: Voice calls are a first-class product goal

**Status:** Accepted  
**Decision:** Design the architecture for voice notes and live calls, even if implementation is staged.

**Reasoning:** Natural spoken interaction is central to the product promise.

**Consequences:** Audio permissions, latency, secure temporary credentials, call state, transcript handling and user controls must be designed deliberately.

## ADR-012: Neighbourhood and Plans are user-facing social surfaces

**Status:** Accepted  
**Decision:** Neighbourhood is a lightweight visual discovery map for places, activities, events, associated characters and opportunities to participate. Plans is a social calendar for invitations, upcoming events, commitments, joined activities and relevant outcomes.

**Reasoning:** The user should experience a coherent social world without having to operate or understand its simulation.

**Consequences:** Character schedules, background progression and event state remain implementation details. Do not build management dashboards or a movement simulator. User-facing information must reflect persisted world state rather than static claims of live presence.

## ADR-013: Learning happens through meaningful social challenge

**Status:** Accepted  
**Decision:** Characters should naturally expose users to varied subjects and challenge them to explain, react, compare, argue, tell stories and express opinions. Language assistance and feedback remain contextual and should not interrupt ordinary conversation.

**Reasoning:** The product's goal is spontaneous, natural communication, not completion of disconnected exercises.

**Consequences:** Dialogue quality must be evaluated for conversational variety, appropriate challenge, natural French and continuity, in addition to grammatical correctness. Adaptive difficulty is a future capability and must not be claimed before it is implemented.
