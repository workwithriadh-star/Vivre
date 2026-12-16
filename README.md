# VIVRE

**Learn French by being part of the conversation.**

VIVRE is a French-learning social experience. Users practise French by talking with a cast of distinct virtual characters who share stories, introduce topics, challenge opinions, make plans and involve the user in an evolving social world.

The world-building happens mostly behind the scenes. Users experience it through conversations, places, activities, invitations and plans.

## Product direction

- **Platforms:** iOS and Android, from one Expo + React Native codebase.
- **Experience:** messaging-first, with visual discovery and social-calendar surfaces.
- **World:** a fictional contemporary social setting beginning in Lyon, France.
- **Initial language:** French.
- **Learning philosophy:** communication and challenge first, contextual feedback second.
- **Product ambition:** a Minimum Lovable Product, not a throwaway prototype.

## Repository structure

~~~text
apps/mobile/       Expo + React Native application
supabase/          Database migrations, functions and configuration
docs/              Product, world, character, architecture and decision records
~~~

## Getting started

### Prerequisites

- Node.js 22.13+ on a supported even-numbered Node release
- Corepack and pnpm 12.29.0
- Git
- Chrome (for the laptop phone-sized preview)
- Expo development build tooling for real iOS/Android device testing

### Install

~~~bash
corepack enable
pnpm install
~~~

### Configure Supabase

VIVRE's dedicated Supabase project is provisioned in the Primary organization (Frankfurt, project ref cgqpatfmfrrdzmdtafui). All eight versioned database migrations have been applied.

1. Initialize the local Supabase CLI configuration if it is not present: supabase init.
2. Link this repository to VIVRE: supabase link --project-ref cgqpatfmfrrdzmdtafui.
3. Check migration alignment: supabase migration list. All eight committed versions are applied.
4. Copy apps/mobile/.env.example to apps/mobile/.env if you have not already done so. It contains the project's URL and publishable key.
5. The Cloudflare Workers AI credentials are configured in Supabase Edge Function Secrets. They remain server-side; never put them in the mobile app.
6. Install the Expo web runtime packages from SDK-matched versions if needed: pnpm --filter @vivre/mobile exec expo install react-dom react-native-web @expo/metro-runtime.
7. Start the phone-sized browser preview with pnpm dev:web.

The publishable key is designed for client apps; Row Level Security is the security boundary. Never put a Supabase secret/service-role key or an AI-provider key in an EXPO_PUBLIC_ variable.

Without apps/mobile/.env, the mobile app uses the in-memory preview. Preview messages are not persistent and reset when the app restarts.

### Run the phone-sized laptop preview

~~~bash
pnpm dev:web
~~~

Expo opens VIVRE in Chrome. Open Chrome DevTools (Ctrl+Shift+I), enable the Device Toolbar (Ctrl+Shift+M), and choose an iPhone-sized device or enter a custom viewport such as 390 × 844. Keep the device toolbar enabled while testing; Expo Fast Refresh updates the preview when code changes.

### Run the native application

~~~bash
pnpm dev:mobile
~~~

Use a native development build to validate microphone, audio, notifications and other native capabilities.

## Working principles

1. PostgreSQL is the source of truth for persistent messages and application state.
2. The mobile client never mutates protected world state without server-side authorization.
3. AI output is untrusted until validated by application logic.
4. Each user's conversations, world, relationships and memories are isolated.
5. Messages persist independently of realtime connections.
6. Event transitions are structured, validated and idempotent.
7. Learning analysis must not interrupt the social conversation.
8. The world exists to create meaningful French interactions; users do not manage its simulation.
9. Product decisions, migrations and prompts are version-controlled.

## Documentation

- [Product direction](docs/PRODUCT.md)
- [System architecture](docs/ARCHITECTURE.md)
- [Architecture decisions](docs/DECISIONS.md)
- [Character dialogue engine](docs/CHARACTER-ENGINE.md)
- [World bible](docs/WORLD-BIBLE.md)
- [Event system](docs/EVENT-SYSTEM.md)
- [Development roadmap](docs/ROADMAP.md)

## Current implementation status

- Product direction, character bible and initial world bible: documented.
- Expo mobile navigation, Inbox, individual/group conversation routes and initial Neighbourhood/Plans/Language screens: implemented.
- Supabase project, eight database migrations, RLS structure, seeded cast and protected world initialization: deployed; structural checks completed.
- Authenticated character-reply Edge Function and Cloudflare Workers AI integration: deployed; first live direct conversation verified.
- Character turn ledger, bounded attempts, rate limits and private Realtime status/reply delivery path: implemented.
- Static place detail screens: implemented; dynamic presence, event state and location-linked social activity are not yet connected.
- Durable background job recovery, long-term memory writing/retrieval, persistent relationship progression, event engine and adaptive language feedback: not yet implemented.
- Voice notes, live calls, push notifications and subscription entitlements: planned.
- Two-account isolation, native development builds and full iOS/Android end-to-end testing: pending.

A committed UI or migration is not considered production-verified until it has been installed, deployed to the intended project and tested end-to-end on iOS and Android.
