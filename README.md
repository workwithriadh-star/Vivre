# VIVRE

**Build a life in French.**

VIVRE is a native mobile social simulation for French immersion. People enter a fictional contemporary community, build relationships with recurring AI characters, participate in conversations and events, and improve their French through meaningful communication.

## Product direction

- **Platforms:** iOS and Android, from one Expo + React Native codebase.
- **Experience:** familiar messaging combined with a visually rich fictional neighbourhood.
- **World:** a fictional neighbourhood in contemporary Lyon, France.
- **Initial language:** French.
- **Learning philosophy:** communication first, contextual feedback second.
- **Product ambition:** a Minimum Lovable Product, not a throwaway prototype.

## Repository structure

```text
apps/mobile/       Expo + React Native application
services/api/      Server-side application API
services/worker/   Durable background processing
packages/          Shared domain, contracts, AI, character and event packages
supabase/
  migrations/      Version-controlled PostgreSQL migrations
docs/              Product, architecture and decision records
```

## Getting started

### Prerequisites

- Node.js 22.13+ on a supported even-numbered Node release
- Corepack and pnpm 12.29.0
- Git
- Expo development build tooling for real iOS/Android device testing

### Install

```bash
corepack enable
pnpm install
```

### Configure Supabase

The VIVRE Supabase project is provisioned separately. Once the dedicated project exists:

1. Initialize the local Supabase CLI configuration if it is not present: `supabase init`.
2. Link the repository to the dedicated VIVRE project: `supabase link --project-ref <project-ref>`.
3. Apply the versioned migrations: `supabase db push`.
4. Copy `apps/mobile/.env.example` to `apps/mobile/.env`.
5. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Never put a Supabase service-role key, secret key or permanent AI-provider key in an `EXPO_PUBLIC_*` variable.

Until a VIVRE Supabase project is configured, the mobile app uses a clearly labelled in-memory preview. Preview messages are not persistent and reset when the app restarts.

### Run the mobile application

```bash
pnpm dev:mobile
```

Use a native development build to validate microphone, audio, notifications and other native capabilities.

## Working principles

1. PostgreSQL is the source of truth for persistent world state.
2. The mobile client never mutates world state without server-side authorization.
3. AI output is untrusted until validated by application logic.
4. Each user's world, relationships, memories and conversations are isolated.
5. Messages persist independently of realtime connections.
6. Event transitions are structured, validated and idempotent.
7. Learning analysis must not interrupt the social conversation.
8. Product decisions, migrations and prompts are version-controlled.

## Documentation

- [Product direction](docs/PRODUCT.md)
- [System architecture](docs/ARCHITECTURE.md)
- [Architecture decisions](docs/DECISIONS.md)
- [Development roadmap](docs/ROADMAP.md)

## Current implementation status

- Product and architecture documentation: committed.
- Native Expo navigation and visual shell: committed.
- Inbox, individual conversation and group conversation preview: committed.
- Supabase client, authentication, persistence repository and initial RLS migration: prepared in the current implementation slice.
- Dedicated Supabase project and live migration execution: pending project selection.
- Character AI responses, memory orchestration, event engine and voice: not yet connected.

A committed UI or migration is not considered production-verified until it has been installed, deployed to the intended project and tested end-to-end on iOS and Android.
