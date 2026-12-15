# VIVRE System Architecture

**Status:** Initial architecture baseline  
**Last reviewed:** 2026-12-15

## Architecture goals

- Deliver one native-feeling application on iOS and Android.
- Keep the world, relationships and memories persistent and isolated per user.
- Separate social dialogue from language analysis.
- Validate AI-proposed state changes before persistence.
- Support reliable messaging when clients disconnect.
- Keep the system understandable for a very small development team.
- Avoid premature microservices.

## High-level structure

    iOS / Android (Expo + React Native)
                  |
                  v
            VIVRE API (Node)
                  |
          +-------+--------+
          |       |        |
        Social   World   Learning
        domain   domain   domain
          |       |        |
          +-------+--------+
                  |
           AI orchestration
                  |
     Provider adapters (LLM / STT / TTS)
                  |
       PostgreSQL + Supabase
         |       |       |
       Auth   Realtime  Storage
                  |
           Durable queues
                  |
         Background worker

The diagram shows logical responsibilities, not separate microservices. Social, world, memory and learning modules initially live in one modular backend application. The API and worker are separate processes that share domain code.

## Mobile application

**Framework:** Expo + React Native + TypeScript  
**Navigation:** Expo Router  
**Server state:** TanStack Query  
**Local UI state:** Zustand  
**Local cache:** SQLite where needed  
**Secure local credentials:** Expo SecureStore  
**Audio:** Expo Audio  
**Motion:** Reanimated when a real interaction requires it

The app is a native iOS/Android product. It is not a website embedded in a mobile shell.

The interface has two visual modes:
- Compact and familiar social messaging for Inbox and conversations.
- Richer, editorial and cinematic presentation for the neighbourhood, events and character profiles.

## Version baseline

Use the stable Expo SDK 58 line as the initial baseline, not SDK 59 prerelease. SDK 58 uses React Native 0.88 and React 19.3. Use Expo's SDK-aware installer to align Expo-managed native packages and run Expo Doctor after installation.

Initial toolchain baseline:
- Node.js 22.13 or newer on a supported even-numbered Node release.
- pnpm 12.29.0.
- Expo SDK 58.
- React 19.3.
- React Native 0.88.

Package versions must be checked against the selected SDK before adding native dependencies. Do not independently upgrade React Native or Expo native modules outside the SDK compatibility matrix.

## Backend

**Database and platform:** Supabase / PostgreSQL  
**Application API:** Node.js + TypeScript + Fastify  
**Background processing:** Separate Node worker  
**Queue:** Supabase Queues initially  
**Realtime:** Supabase Realtime private Broadcast channels  
**Files:** Private Supabase Storage buckets

PostgreSQL is the source of truth for durable messages, world state, events, relationships and memories. Realtime is a delivery mechanism, not the permanent message store.

## Domain modules

1. Identity: accounts, profiles, preferences and entitlements.
2. World: user world instances, world clock, locations and state.
3. Characters: shared definitions and per-world character instances.
4. Relationships: user-character and character-character relationships.
5. Conversations: individual and group threads, messages and receipts.
6. Events: definitions, instances, invitations, decisions and transitions.
7. Memory: structured facts, episodic history, summaries and retrieval.
8. Learning: language profiles, observations, saved expressions and reinforcement.
9. Voice: audio assets, transcription, generated speech and live sessions.
10. Notifications: preferences, schedules and push delivery.
11. Usage: provider usage, budgets and product entitlements.

These are modules in a modular monolith, not separate deployable services by default.

## AI orchestration

AI providers are accessed only through server-side adapters.

The dialogue pipeline:
1. Persist and validate the user's message.
2. Load the conversation participants and current event.
3. Retrieve relevant character, relationship and world context.
4. Generate a candidate dialogue response and structured proposed actions.
5. Validate proposed actions against application rules.
6. Persist messages and validated state transitions transactionally where possible.
7. Publish updates through Realtime.
8. Run language analysis asynchronously.

AI output is untrusted input. It cannot execute arbitrary SQL or write directly to tables.

## Memory

Use structured memory as the canonical record:
- User memory.
- Character memory.
- Relationship memory.
- Episodic memory.
- World memory.
- Language memory.

Semantic retrieval is supplementary. Extract and index selected useful memories, not every raw message. Store source references and confidence so an inference is not silently promoted into a fact.

## World simulation

The world is event-driven and bounded.

- Character schedules and event templates are authored.
- The worker advances relevant events.
- AI improvises dialogue within the validated event context.
- Important decisions are stored as structured state.
- No continuous simulation of invisible conversations.
- No penalty for user absence; provide catch-up summaries and recovery paths.

## Messaging and realtime

- User messages are persisted before generation begins.
- AI turns are handled as durable jobs.
- Realtime Broadcast notifies authorized connected clients.
- Clients recover by refetching canonical messages after reconnecting.
- Use idempotency keys to prevent duplicate user messages, AI turns and event actions.
- Typing indicators are transient; messages are durable.

## Voice

Voice notes and live calls are separate capabilities.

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
- Route world-changing tool calls through authenticated backend validation.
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

    apps/mobile/        Expo mobile application
    services/api/       HTTP API
    services/worker/    Background worker
    packages/contracts/ Shared schemas and API contracts
    packages/domain/    Domain types and rules
    packages/ai/        AI provider adapters and orchestration
    packages/characters/Character definitions
    packages/events/    Event definitions and rules
    packages/config/    Shared tooling
    supabase/migrations Database migrations
    supabase/seed/      Development seed data
    docs/               Product and technical documentation

## Environments

Maintain isolated development, staging and production environments. Never point local development at production data. Database migrations, seed data and prompt versions are source-controlled.

## Architectural non-goals

- No microservices until a measurable scaling or team boundary justifies them.
- No 3D simulation engine in the initial product.
- No autonomous agents with unrestricted database access.
- No unlimited background generation.
- No dependency on one AI model provider.
