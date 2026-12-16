# VIVRE

**Learn French by being part of the conversation.**

VIVRE is a French-learning social experience built around four pillars: Inbox, World, Situations and French.

## The product

- **Inbox:** ongoing conversations with a recurring cast of fictional characters.
- **World:** the social world behind those conversations, with Neighbourhood discovery and Plans inside it.
- **Situations:** ready-made practice situations curated by the product owner, with adjustable help and text/audio/ready-answer response options.
- **French:** review of vocabulary, grammar, expressions, recurring mistakes and speaking progress.

The full product definition, user experience, character and world canon, architecture, decisions, implementation status and roadmap live in one place:

**[Read the VIVRE master document](VIVRE.md)**

## Getting started

### Prerequisites

- Node.js 22.13+ on a supported even-numbered Node release
- Corepack and pnpm 12.29.0
- Git
- Chrome for the phone-sized browser preview
- Expo development build tooling for real iOS/Android device testing

### Install

```bash
corepack enable
pnpm install
```

### Configure Supabase

The dedicated VIVRE Supabase project is provisioned in the Primary organization (Frankfurt, project ref `cgqpatfmfrrdzmdtafui`). Eight versioned database migrations have been applied.

1. Run `supabase init` if local Supabase CLI configuration is missing.
2. Link the repository: `supabase link --project-ref cgqpatfmfrrdzmdtafui`.
3. Check migration alignment: `supabase migration list`.
4. Copy `apps/mobile/.env.example` to `apps/mobile/.env`. It contains the project URL and publishable key.
5. Cloudflare Workers AI credentials belong in Supabase Edge Function Secrets. Keep them server-side.
6. If needed, install the SDK-matched web preview packages: `pnpm --filter @vivre/mobile exec expo install react-dom react-native-web @expo/metro-runtime`.

The publishable key is designed for client apps; Row Level Security is the security boundary. Never place a Supabase service-role key or AI-provider key in an `EXPO_PUBLIC_` variable.

Without `apps/mobile/.env`, the app uses the in-memory preview. Preview messages are not persistent and reset when the app restarts.

### Run the browser preview

```bash
pnpm dev:web
```

In Chrome, open DevTools, enable Device Toolbar and choose a phone-sized viewport.

### Run the native application

```bash
pnpm dev:mobile
```

Use a native development build to validate microphone, audio, notifications and other native capabilities.
