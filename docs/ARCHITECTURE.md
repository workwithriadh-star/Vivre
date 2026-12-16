# VIVRE System Architecture

**Status:** Current implementation baseline plus target architecture  
**Last reviewed:** 2026-12-16

## Architecture goals

- Deliver one native-feeling application on iOS and Android.
- Keep conversations, world state, relationships and memories persistent and isolated per user.
- Separate social dialogue from language analysis.
- Validate AI-proposed state changes before persistence.
- Support reliable messaging when clients disconnect.
- Keep the system understandable for a very small development team.
- Avoid premature infrastructure and microservices.

## Current architecture

The following describes what is implemented now, not a proposed future stack.

    Expo + React Native mobile app
                |
         Supabase client
                |
       Supabase Auth / Postgres
          |           |
       Realtime    RLS / RPC
          |
    character-reply Edge Function
          |
    Cloudflare Workers AI

**Mobile:** Expo + React Native + TypeScript, Expo Router, Supabase client, custom React context/reducer for conversation state.

**Backend:** Supabase Auth, PostgreSQL, Row Level Security, database functions/triggers, private Realtime Broadcast and Supabase Edge Functions.

**Dialogue provider:** Cloudflare Workers AI, called server-side by the authenticated character-reply Edge Function.

There is currently no separate Fastify API service, Node background worker, Supabase Queue integration, TanStack Query or Zustand in the implemented application. Do not document these as existing dependencies or add them without a concrete product or reliability need.

## Mobile application

**Framework:** Expo + React Native + TypeScript  
**Navigation:** Expo Router  
**Conversation state:** Custom React context and reducer  
**Backend client:** Supabase JavaScript client  
**Platforms:** iOS and Android

The app is a native iOS/Android product, not a website embedded in a mobile shell. Expo web is useful for previewing UI, but native builds are required to validate device capabilities such as audio, notifications and secure session behaviour.

The interface has two visual modes:
- Compact, familiar social messaging for Inbox and conversations.
- Richer visual discovery and event surfaces for Neighbourhood and Plans.

The Neighbourhood is a discovery surface for places, activities, events and opportunities. Plans is a social calendar. Neither is a management interface for the simulation.

## Version baseline

Use the stable Expo SDK 58 line as the initial baseline, not SDK 59 prerelease. SDK 58 uses React Native 0.88 and React 19.3. Use Expo's SDK-aware installer to align Expo-managed native packages and run Expo Doctor after installation.

Initial toolchain baseline:
- Node.js 22.13 or newer on a supported even-numbered Node release.
- pnpm 12.29.0.
- Expo SDK 58.
- React 19.3.
- React Native 0.88.

Package versions must be checked against the selected SDK before adding native dependencies. Do not independently upgrade React Native or Expo native modules outside the SDK compatibility matrix.

## Backend: implemented today

**Platform:** Supabase  
**Database:** PostgreSQL  
**Authentication:** Supabase Auth  
**Authorization:** RLS and narrowly scoped database functions  
**Realtime:** Private Supabase Realtime Broadcast channels  
**Server-side dialogue:** Supabase Edge Function  
**Model provider:** Cloudflare Workers AI

PostgreSQL is the source of truth for durable messages and persisted application state. Realtime is a delivery mechanism, not the permanent message store.

The character-reply function validates the caller, checks conversation membership, reserves an idempotent character turn, loads authorized context, calls the model and saves validated replies through a protected database function. The model has no direct database credentials and cannot execute tools.

## Important reliability boundary

The current Edge Function uses EdgeRuntime.waitUntil to continue generation after the request is accepted. This is not a durable queue. It does not provide the same delivery, retry and recovery guarantees as a persistent job system if execution is interrupted.

The current turn ledger provides idempotency, bounded attempts and per-user rate limits, but it does not by itself guarantee that every accepted job will eventually finish.

**Before expanding autonomous event activity or relying on background world progression, add durable job processing with:**
- Persistent job records and explicit states.
- Atomic claiming and lease/visibility timeout.
- Retry policy with backoff and a dead-letter or terminal-failure state.
- Idempotent handlers and state transitions.
- Recovery of jobs abandoned by interrupted workers.
- Operational visibility into age, attempts and failures.

Do not add a separate Node service or queue product automatically. First evaluate the simplest reliable option within the existing Supabase architecture.

## Target domain boundaries

These are logical responsibilities to introduce incrementally. They are not all implemented yet.

1. **Identity:** accounts, profiles, preferences and entitlements.
2. **World:** per-user world instances, bounded world progression and locations.
3. **Characters:** shared definitions and per-world character state.
4. **Relationships:** user-character and character-character relationships.
5. **Conversations:** individual and group threads, messages and receipts.
6. **Events:** invitations, decisions, attendance, outcomes and transitions.
7. **Memory:** structured facts, episodic history, summaries and retrieval.
8. **Learning:** language profiles, observations, saved expressions and reinforcement.
9. **Voice:** audio assets, transcription, generated speech and live sessions.
10. **Notifications:** preferences, schedules and push delivery.
11. **Usage:** provider usage, budgets and product entitlements.

Keep these as modules in a modular backend unless measurable scale or team boundaries justify separate services.

## AI orchestration

AI providers are accessed only through server-side code.

The intended dialogue pipeline:
1. Persist and validate the user's message.
2. Load conversation participants and relevant social context.
3. Retrieve relevant character, relationship, event and learning context.
4. Generate candidate dialogue and, where needed, structured proposed actions.
5. Validate proposed actions against application rules.
6. Persist messages and validated state transitions.
7. Publish updates through private Realtime.
8. Run language analysis separately so it does not interrupt the conversation.

AI output is untrusted input. It cannot execute arbitrary SQL or write directly to tables.

## Memory

Use structured memory as the canonical record:
- User memory.
- Character memory.
- Relationship memory.
- Episodic memory.
- World and event memory.
- Language memory.

Semantic retrieval is supplementary. Extract and index selected useful memories, not every raw message. Store source references and confidence so an inference is not silently promoted into a fact.

Memory writing and retrieval are not yet a complete implemented system. Do not imply that long-term continuity is solved merely because recent conversation history is included in a prompt.

## World and event progression

The world exists to create believable social context and meaningful opportunities for French communication.

- Character routines, places and event templates are authored.
- The system advances relevant events in bounded beats.
- Characters can have activities and conversations outside the user's immediate view, but the app does not need to expose the simulation machinery.
- AI improvises dialogue within validated context.
- Important decisions and outcomes become persistent state.
- Do not simulate every unseen minute or generate unlimited background messages.
- No penalty for user absence; provide concise, relevant catch-up.

Neighbourhood is a visual discovery map. Plans is a social calendar. The user discovers places, activities, invitations and outcomes; they do not manage the simulation.

## Messaging and Realtime

- User messages are persisted before generation begins.
- Character replies are generated by the authenticated Edge Function.
- The turn ledger supports idempotency, bounded attempts and per-user rate limits.
- Private Realtime Broadcast notifies authorized connected clients.
- Clients recover by refetching canonical messages after reconnecting.
- Typing indicators are transient; messages are durable.

The current asynchronous generation path is not yet backed by durable job recovery. See the reliability boundary above.

## Voice

Voice notes and live calls are separate capabilities and remain planned work.

Voice notes:
- Record audio on device.
- Upload to private storage.
- Transcribe or otherwise extract text for dialogue processing.
- Store transcript and audio metadata according to user settings.
- Generate character audio through a provider adapter.

Live calls:
- Use a low-latency realtime provider.
- Create short-lived credentials on the backend.
- Never expose permanent provider keys in the app.
- Route world-changing actions through authenticated backend validation.
- Persist a call summary and approved learning observations after the session.

## Security

- Enable RLS on exposed user-owned tables.
- Use explicit ownership predicates, not merely authenticated-role checks.
- Keep service-role and AI provider secrets server-side.
- Use private storage buckets and controlled access.
- Isolate every user's world, conversation and memory.
- Treat user messages, generated text and retrieved memories as untrusted prompt content.
- Provide account deletion, data export and audio-retention controls.

## Repository structure

The current repository is organized around the mobile app, Supabase backend and documentation. Do not create target directories merely to match a diagram; introduce shared packages or worker code when a real implementation needs them.

Planned logical areas may eventually include shared domain types and contracts, AI provider adapters, event definitions, durable background job handlers, learning analysis and voice providers.

## Environments

Maintain isolated development, staging and production environments before public launch. Never point local development at production data unintentionally. Database migrations, seed data and prompt versions are source-controlled.

## Architectural non-goals

- No microservices until a measurable scaling or team boundary justifies them.
- No 3D simulation engine in the initial product.
- No autonomous agents with unrestricted database access.
- No unlimited background generation.
- No dependency on one AI model provider.
- No new infrastructure just to match a future-state architecture diagram.
