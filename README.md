# VIVRE

**Build a life in French.**

VIVRE is a mobile-first social simulation for French immersion. People enter a fictional contemporary community, build relationships with recurring AI characters, participate in conversations and events, and improve their French through meaningful communication.

## Product direction

- **Platforms:** iOS and Android, from one React Native codebase.
- **Experience:** familiar messaging combined with a visually rich fictional neighbourhood.
- **World:** a fictional neighbourhood in contemporary Lyon, France.
- **Initial language:** French.
- **Learning philosophy:** communication first, contextual feedback second.
- **Product ambition:** a Minimum Lovable Product, not a throwaway prototype.

## Repository structure

```text
apps/
  mobile/       Expo + React Native application
services/
  api/          HTTP API and domain orchestration
  worker/       Durable background processing
packages/
  contracts/    Shared API and event schemas
  domain/       Product domain types and rules
  ai/           Provider adapters and AI orchestration
  characters/   Character definitions and prompts
  events/       Event definitions and orchestration
  config/       Shared tooling configuration
supabase/
  migrations/   Version-controlled database changes
  seed/         Development seed data
docs/           Product, architecture and decision records
```

## Getting started

### Prerequisites

- Node.js **22.13+** (or a supported even-numbered Node release)
- pnpm (use the version pinned in `package.json`)
- Git
- Expo account for device builds and distribution
- Supabase project for authenticated backend development

### Install

```bash
corepack enable
pnpm install
```

### Configure the mobile app

Copy `apps/mobile/.env.example` to `apps/mobile/.env` and provide:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Only public/publishable Supabase credentials belong in the mobile app. Never put a Supabase service-role key or permanent AI provider key in client-side configuration.

### Run

```bash
pnpm --filter @vivre/mobile start
```

A native development build is the intended environment for validating the full application, especially audio, notifications and other native features.

## Working principles

1. PostgreSQL is the source of truth for persistent world state.
2. The mobile client never mutates world state without server-side authorization.
3. AI output is untrusted until validated by application logic.
4. Each user's world, relationships, memories and conversations are isolated.
5. Messages persist independently of realtime connections.
6. Event transitions are structured, validated and idempotent.
7. Learning analysis must not interrupt the social conversation.
8. Product decisions and database changes are documented and version-controlled.

## Documentation

- [Product direction](docs/PRODUCT.md)
- [System architecture](docs/ARCHITECTURE.md)
- [Architecture decision records](docs/DECISIONS.md)
- [Roadmap](docs/ROADMAP.md)

## Status

The repository foundation is being established. Product documentation and the initial mobile shell are not yet a complete or deployable VIVRE application. Backend integrations, database migrations, AI orchestration, voice and world simulation will be implemented in subsequent slices.
