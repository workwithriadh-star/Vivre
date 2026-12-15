# VIVRE Character Dialogue Engine

## First vertical slice

The authenticated `character-reply` Edge Function handles one user message at a time.

1. The app persists the user's message first.
2. The function validates the caller's Supabase session and confirms the user owns the message in the conversation.
3. Postgres reserves an idempotent turn with a per-user hourly limit and a bounded retry count.
4. The function reads only the user's conversation, active participants, character definitions and recent history through the caller's RLS context.
5. The OpenAI Responses API generates structured dialogue. The model receives no tools and has no database credentials.
6. A private Postgres function validates the selected characters against actual conversation membership and atomically inserts their messages.
7. The existing message trigger updates the conversation and broadcasts each reply to private subscribers.

## Character behaviour v1

The first pass uses the five approved character directions:
- Camille: outgoing social connector.
- Thomas: funny, impulsive, chaotic.
- Sarah: direct, opinionated and honest.
- Mehdi: reflective and nuanced.
- Inès: observant, creative and reserved.

These are deliberately provisional until the character bible is completed.

Direct chats produce one reply. Group chats produce one or two replies, never an automatic round-robin of the entire cast. The model may not invent external actions or change world state.

## Required secrets

Set these in Supabase Project Settings -> Edge Functions -> Secrets (or the Supabase CLI):

- `OPENAI_API_KEY`: required. Keep it server-side. Never put it in the mobile app or Git.
- `OPENAI_MODEL`: optional. Defaults to `gpt-6.1-terra`.

The function is deployed with JWT verification enabled. The app uses its Supabase session; no OpenAI credential is sent to the client.

## Known boundaries

This slice does not yet implement durable long-term memory summarization, event reactions, multi-turn character scheduling, voice, or language feedback. Character memory fields are read if populated, but no memory writer exists yet. Provider spend limits and moderation policies still need a product-level decision.
