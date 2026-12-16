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
- Chrome (for the laptop phone-sized preview)
- Expo development build tooling for real iOS/Android device testing

### Install

```bash
corepack enable
pnpm install
```

### Configure Supabase

VIVRE's dedicated Supabase project is already provisioned in the Primary organization (Frankfurt, project ref `cgqpatfmfrrdzmdtafui`). Both repository migrations have been applied and their version numbers match the remote migration history.

1. Initialize the local Supabase CLI configuration if it is not present: `supabase init`.
2. Link this repository to VIVRE: `supabase link --project-ref cgqpatfmfrrdzmdtafui`.
3. Check migration alignment: `supabase migration list`. All five committed versions are already applied; `supabase db push` should have nothing new to apply.
4. Copy `apps/mobile/.env.example` to `apps/mobile/.env`. It already contains the project's URL and publishable key.
5. In Supabase Dashboard, open [Edge Function Secrets](https://supabase.com/dashboard/project/cgqpatfmfrrdzmdtafui/functions/secrets) and add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. The token needs only `Account > Workers AI > Read`. Optionally set `CLOUDFLARE_MODEL`; it defaults to `@cf/meta/llama-3.3-70b-instruct-fp8-fast`.
6. Install the Expo web runtime packages from the SDK-matched versions: `pnpm --filter @vivre/mobile exec expo install react-dom react-native-web @expo/metro-runtime`.
7. Start the phone-sized browser preview with `pnpm dev:web`.

The publishable key is designed for client apps; Row Level Security is the security boundary. Cloudflare credentials belong only in Supabase Edge Function Secrets. Never put a Supabase secret/service-role key or an AI-provider key in an `EXPO_PUBLIC_*` variable.

Without `apps/mobile/.env`, the mobile app uses the in-memory preview. Preview messages are not persistent and reset when the app restarts.

### Run the phone-sized laptop preview

```bash
pnpm dev:web
```

Expo opens VIVRE in Chrome. Open Chrome DevTools (`Ctrl+Shift+I`), enable the Device Toolbar (`Ctrl+Shift+M`), and choose an iPhone-sized device or enter a custom viewport such as 390 × 844. Keep the device toolbar enabled while testing; Expo Fast Refresh updates the preview when code changes.

### Run the native application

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
- [Character dialogue engine](docs/CHARACTER-ENGINE.md)
- [Development roadmap](docs/ROADMAP.md)

## Current implementation status

- Product and architecture documentation: committed.
- Native Expo navigation and visual shell: committed.
- Inbox, individual conversation and group conversation preview: committed.
- Supabase client, authentication, persistence repository and two live RLS migrations: committed and deployed to the dedicated Primary project.
- Database structure, seeded cast, row-level policies, message trigger and RPC privileges: verified through Supabase.
- Local mobile `.env` setup, two-account isolation, Expo builds and on-device end-to-end tests: pending.
- Authenticated character-reply Edge Function, idempotent turn ledger and mobile invocation: deployed and configured for Cloudflare Workers AI. Live generation awaits the Cloudflare secrets and first end-to-end test.
- Long-term memory writing/retrieval, event engine, language feedback and voice: not yet connected.

A committed UI or migration is not considered production-verified until it has been installed, deployed to the intended project and tested end-to-end on iOS and Android.
