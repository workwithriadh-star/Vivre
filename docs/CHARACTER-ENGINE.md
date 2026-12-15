# VIVRE Character Dialogue Engine

## First vertical slice

The authenticated `character-reply` Edge Function handles one user message at a time.

1. The app persists the user's message first.
2. The function validates the caller's Supabase session and confirms the user owns the message in the conversation.
3. Postgres reserves an idempotent turn with a per-user hourly limit and a bounded retry count.
4. The function reads only the user's conversation, active participants, character definitions and recent history through the caller's RLS context.
5. Cloudflare Workers AI generates structured dialogue through its OpenAI-compatible Chat Completions endpoint. The model receives no tools and has no database credentials.
6. A private Postgres function validates the selected characters against actual conversation membership and atomically inserts their messages.
7. The existing message trigger updates the conversation and broadcasts each reply to private subscribers.

## Test provider

The initial test provider is Cloudflare Workers AI. The default model is:

```text
@cf/meta/llama-3.3-70b-instruct-fp8-fast
```

It supports Workers AI JSON Mode. JSON-mode output is still treated as untrusted and is validated by the Edge Function and Postgres before being saved.

Cloudflare's Workers Free plan includes 10,000 Neurons per day. Requests stop after the free daily allocation is exhausted. Usage resets at 00:00 UTC. Workers AI pricing and model rates can change; check the [current pricing page](https://developers.cloudflare.com/workers-ai/platform/pricing/).

## Required Supabase Edge Function secrets

Set these in [VIVRE Edge Function Secrets](https://supabase.com/dashboard/project/cgqpatfmfrrdzmdtafui/functions/secrets):

- `CLOUDFLARE_ACCOUNT_ID`: required. The Cloudflare account ID that owns Workers AI.
- `CLOUDFLARE_API_TOKEN`: required. Create a token with the minimum `Account > Workers AI > Read` permission. Keep it server-side.
- `CLOUDFLARE_MODEL`: optional. Defaults to `@cf/meta/llama-3.3-70b-instruct-fp8-fast`.

No OpenAI key is needed for the current test provider. Never put the Cloudflare token in the mobile app, an `EXPO_PUBLIC_*` variable or Git.

The function is deployed with JWT verification enabled. The app uses its Supabase session; the Cloudflare credential is sent only from the Supabase Edge Function.

## Character behaviour v1

The first pass uses the five approved character directions:

- Camille: outgoing social connector.
- Thomas: funny, impulsive, chaotic.
- Sarah: direct, opinionated and honest.
- Mehdi: reflective and nuanced.
- Inès: observant, creative and reserved.

These are deliberately provisional until the character bible is completed.

Direct chats produce one reply. Group chats produce one or two replies, never an automatic round-robin of the entire cast. The model may not invent external actions or change world state.

## Known boundaries

This slice does not yet implement durable long-term memory summarization, event reactions, multi-turn character scheduling, voice, or language feedback. Character memory fields are read if populated, but no memory writer exists yet. Provider usage budgets, moderation policies and production provider selection still need product-level decisions.
