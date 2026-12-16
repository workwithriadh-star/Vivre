# VIVRE Character Dialogue Engine

## Purpose

The character engine powers the social conversations through which users practise French. Characters should feel like distinct people with their own interests, opinions, habits, relationships and lives. They are not language teachers wearing character costumes.

The engine should help users understand and express themselves by creating meaningful conversational pressure: unfamiliar topics, follow-up questions, stories, disagreement, debate, humour and unexpected turns.

Characters are fictional interactive characters. They must never claim to be actual human users. If asked directly, they should answer honestly without turning ordinary conversations into repeated AI disclaimers.

## Current implementation: first live vertical slice

The authenticated character-reply Edge Function handles one user message at a time.

1. The app persists the user's message first.
2. The function validates the caller's Supabase session and confirms the user owns the message in the conversation.
3. Postgres reserves an idempotent turn with a per-user hourly limit and bounded attempts.
4. The function reads the user's conversation, active participants, character definitions and recent history through the caller's RLS context.
5. Cloudflare Workers AI generates structured dialogue through its OpenAI-compatible Chat Completions endpoint. The model receives no tools and has no database credentials.
6. A private Postgres function validates selected characters against actual conversation membership and atomically inserts their messages.
7. The existing message trigger updates the conversation and broadcasts each reply to private subscribers.

The function is deployed with JWT verification enabled. The first live direct conversation has been tested successfully.

## Test provider

The current test provider is Cloudflare Workers AI. The default model is:

~~~text
@cf/meta/llama-3.3-70b-instruct-fp8-fast
~~~

It supports Workers AI JSON Mode. JSON-mode output is still treated as untrusted and is validated by the Edge Function and Postgres before being saved.

Cloudflare's Workers Free plan includes 10,000 Neurons per day. Requests stop after the free daily allocation is exhausted. Usage resets at 00:00 UTC. Workers AI pricing and model rates can change; check the [current pricing page](https://developers.cloudflare.com/workers-ai/platform/pricing/).

## Required Supabase Edge Function secrets

The following secrets are configured in the VIVRE Supabase Edge Function environment:

- CLOUDFLARE_ACCOUNT_ID: Cloudflare account ID that owns Workers AI.
- CLOUDFLARE_API_TOKEN: server-side token with the minimum Account > Workers AI > Read permission.
- CLOUDFLARE_MODEL: optional model override; defaults to @cf/meta/llama-3.3-70b-instruct-fp8-fast.

No OpenAI key is needed for the current test provider. Never put the Cloudflare token in the mobile app, an EXPO_PUBLIC_ variable or Git.

## Character canon v1

The five approved character identities and their social dynamics are documented in the character bible and stored in the database:

- **Camille:** outgoing social connector; lively and socially confident.
- **Thomas:** funny, impulsive and chaotic; fast, expressive voice.
- **Sarah:** direct, opinionated and honest; concise, dry humour.
- **Mehdi:** reflective and nuanced; thoughtful, sometimes long-winded.
- **Inès:** observant, creative and reserved; precise, understated voice.

Their jobs, histories, interests, flaws, speaking patterns and relationships should remain consistent. Character details must not drift simply because a model invents a more convenient story.

## Conversation behaviour

- Direct chats produce exactly one character reply.
- Group chats produce one or two character replies; silence is allowed when it feels natural.
- Never make the whole cast reply in a mechanical round-robin.
- Characters respond to the meaning and emotional tone of the user's message before considering language-learning opportunities.
- Characters should introduce varied subjects, share stories, ask genuine questions, challenge opinions and disagree when it fits their personalities.
- Do not make every reply a question.
- Do not make every interaction a lesson, quiz or correction.
- Use contemporary, natural French with appropriate register, contractions and character-specific slang.
- Keep spelling readable even when the spoken register is informal.
- Correct the user only when asked or when a learning feature explicitly provides feedback.
- Preserve established facts and relationship continuity. Do not invent shared events or major personal facts.
- The model cannot claim to have sent messages, attended events or changed world state unless the application has actually persisted that action.

## Learning-aware dialogue

The engine should gradually challenge the user without making the social experience feel like an exam.

Useful challenge patterns include:
- Asking the user to explain or defend an opinion.
- Introducing an unfamiliar but accessible topic.
- Telling a story with enough detail to invite a reaction.
- Asking for comparisons, reasons, predictions or personal examples.
- Presenting a dilemma with no obvious answer.
- Respectfully disagreeing or offering a different perspective.
- Following up when the user's answer is very short, while allowing the conversation to move on naturally.

Challenge difficulty should eventually use a language profile and observed performance. Until that system exists, avoid pretending that difficulty is being precisely personalized.

## Known boundaries and next engineering work

The current implementation does not yet provide a complete durable world or learning engine.

Not yet implemented:
- Durable background job queue and recovery for interrupted generation.
- Structured long-term memory writing and retrieval.
- Persistent relationship progression.
- Event-triggered character conversations and invitations.
- Scheduled character activity.
- Learning profile, language analysis and adaptive challenge.
- Voice notes and live calls.
- Production-grade usage budgets, moderation and provider evaluation.

Recent conversation history is not a substitute for durable long-term memory. The turn ledger provides idempotency and bounded attempts, but the current EdgeRuntime.waitUntil execution path is not a durable job queue. Build durable processing before depending on unattended event progression.
