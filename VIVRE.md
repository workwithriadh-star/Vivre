# VIVRE

**Learn French by being part of the conversation.**

VIVRE is a French-learning social experience. Users improve their French by talking with a recurring cast of fictional people, participating in an evolving social world, and practising through curated situations.

The goal is natural communication: understanding, reacting, expressing opinions, telling stories and handling unexpected turns. VIVRE combines an ongoing social experience with focused practice and a separate learning-review space.

> **This is the single source of truth for VIVRE.** It contains the product direction, user experience, world and character canon, technical architecture, decisions, implementation status and development roadmap. Update this file when a decision changes. Do not recreate separate overlapping product, world, architecture, decision or roadmap documents.

## How to read status

- **[x] Done:** implemented and verified to the stated level.
- **[~] Partial:** started, or implemented but not fully verified.
- **[ ] Not done:** not implemented.
- **[?] Decision needed:** not yet agreed.

Designed, implemented and tested are different states. A screen existing does not prove that the complete feature works.

---

# 1. Product direction

## Product thesis

VIVRE helps learners move from understanding French to using it spontaneously. The social world gives users reasons to communicate; curated Situations give them focused practice; the French area helps them notice and reinforce progress.

**Core loop:** World creates social context → Inbox interaction → French learning observations → stronger future interaction.

Situations provide a parallel, curated practice path.

## The four pillars

### 1. Inbox: talk to people

The main social interaction surface. Users have ongoing private and group conversations with recurring characters. Conversations should feel socially meaningful, varied and natural, not like lessons with chatbot personalities.

### 2. World: the social world behind the conversations

The World powers the people and interactions in Inbox. Characters have lives, relationships, routines, activities and plans. Background world activity creates believable context, conversations, invitations, events and opportunities.

The machinery stays backstage. Users experience the World through two areas:

- **Neighbourhood:** a simple visual map to discover places, activities, events, characters associated with places and opportunities to participate.
- **Plans:** the social calendar inside World. It shows invitations, upcoming dinners and outings, relevant personal commitments, events the user joined, and meaningful outcomes or developments that happened while they were away.

Users do not manage character schedules, movement, simulation or event orchestration. The World exists to make the social experience feel alive and give people reasons to talk.

### 3. Situations: choose a ready-made situation and practise

A dedicated place to browse and complete curated French-practice situations. **Riadh creates and curates the situations himself**, drawing inspiration from movies and social-media content. VIVRE provides the practice experience; it does not automatically invent the user's situation library.

A user chooses a situation, chooses how much help they want, responds, and continues through the situation's interactions until it is complete.

**Assistance levels**
1. **No help:** respond independently.
2. **Useful words and expressions:** get relevant vocabulary and phrases to help formulate a response.
3. **Read aloud:** practise saying a prepared sentence aloud, focusing on pronunciation, rhythm and intonation.

**Ways to respond**
- Type a response.
- Record and send an audio response.
- Choose from ready-made answers when the situation provides them.

Assistance level and response method are separate choices. A ready-made answer is a response option, not another assistance level. The exact combinations available may depend on how a situation is authored.

Situations are distinct from Inbox conversations:
- Inbox is spontaneous, ongoing social interaction.
- Situations are intentionally curated practice with a defined starting point and progression.

Media can inspire original situations, themes and language. Do not copy copyrighted scripts, dialogue, clips or substantial protected expression.

### 4. French: review and improve

The learning area helps users understand and review what they are learning through VIVRE:
- Vocabulary and useful expressions.
- Grammar patterns.
- Recurring mistakes.
- Naturalness, register and conversational appropriateness.
- Pronunciation, rhythm and speaking development.
- Progress over time and opportunities to reuse what they have learned.

Learning analysis is separate from social dialogue. Characters should not interrupt ordinary conversations with unsolicited corrections.

## Main navigation

The agreed target navigation is:

1. **Inbox**
2. **World**
   - Neighbourhood
   - Plans
3. **Situations**
4. **French**

Inbox is the default landing screen.

**Navigation status (16 December 2026):** implemented and manually verified in the local app. The four top-level tabs are Inbox, World, Situations and French. Neighbourhood and Plans are nested inside World. Situations currently has a placeholder screen; the curated library and practice flow remain unimplemented.

## What VIVRE is not

- A conventional grammar course with an AI chat feature.
- A collection of disconnected roleplays replacing ongoing conversations.
- A virtual companion pretending to be a real human.
- A neighbourhood-management or city-management game.
- A 3D open-world game.
- A social network connecting learners to strangers.

Characters are fictional interactive characters. They should feel socially believable, but VIVRE must be honest if a user asks what they are.

## Product principles

1. **People first, teachers second.** Characters have their own interests, opinions, motives and relationships.
2. **Communication before correction.** Respond to what the user means; keep language feedback separate unless requested.
3. **Challenge creates learning.** Introduce unfamiliar topics, follow-up questions, stories, disagreement, debate and unexpected turns.
4. **Continuity matters.** Conversations, preferences, promises, relationships and event outcomes influence future interactions.
5. **The World stays backstage.** Show messages, people, places, invitations and plans, not simulation machinery.
6. **Situations are curated.** The user authors the situation library; the app supports the practice flow.
7. **Assistance is optional.** Users choose how much help they need.
8. **Natural French matters.** Teach register, rhythm, everyday expressions, contractions and appropriate slang, not only grammatical correctness.
9. **Difficulty should adapt over time.** Challenge users near the edge of their ability without making every interaction a test.
10. **No absence penalty.** Catch-up is clear, bounded and guilt-free.
11. **Trust over manipulation.** Characters are disclosed as fictional; notifications are controllable and never guilt-based.

## Audience, language and setting

- **Primary audience hypothesis:** adult French learners around A2–B1 who understand some French but struggle to respond spontaneously, follow natural speech and participate in longer conversations.
- **Secondary audience hypothesis:** B2–C1 learners seeking naturalness, nuance, fluency and conversational agility.
- **Initial language:** French.
- **Initial setting:** a fictional contemporary neighbourhood in Lyon, France.
- **Platforms:** iOS and Android from one Expo + React Native codebase.
- **Product ambition:** a Minimum Lovable Product, not a throwaway prototype.

Audience levels are hypotheses to validate, not hard account restrictions.

---

# 2. The user experience

## 2.1 Inbox

The Inbox supports:
- Private one-to-one conversations.
- Group conversations.
- Persistent recurring characters.
- Text messages now; voice messages and calls as future capabilities.
- Social updates and invitations when they naturally belong in a conversation.

### Conversation behaviour

- A direct chat produces exactly one character reply.
- A group chat produces one or two character replies; silence is allowed when natural.
- Do not make every character reply in a mechanical round-robin.
- Do not make every reply a question.
- Characters respond to meaning and emotional tone first.
- Characters introduce varied subjects, share stories, ask genuine questions, challenge opinions and disagree when appropriate.
- Do not make every interaction a lesson, quiz or correction.
- Use contemporary, natural French with appropriate register, contractions and character-specific slang.
- Keep spelling readable even when the spoken register is informal.
- Correct the user only when asked or when a learning feature explicitly provides feedback.
- Do not invent shared events, promises or major personal facts.
- Characters must never claim to be actual human users. If asked directly, they answer honestly.

### Dialogue challenge

Useful ways to create meaningful conversational challenge:
- Ask the user to explain or defend an opinion.
- Introduce an unfamiliar but accessible topic.
- Tell a story with enough detail to invite a reaction.
- Ask for comparisons, reasons, predictions or personal examples.
- Present a dilemma with no obvious answer.
- Respectfully disagree or offer a different perspective.
- Follow up when an answer is very short, while allowing the conversation to move on naturally.

Challenge should eventually adapt to a language profile and observed performance. Until that system exists, do not pretend difficulty is being precisely personalized.

## 2.2 World: Neighbourhood and Plans

### Neighbourhood

A lightweight visual discovery map. It can show:
- Places and their atmosphere.
- Activities associated with places.
- Events taking place there.
- Characters associated with a place.
- Confirmed event attendance when supported by persisted state.
- Opportunities to participate.

The map is for discovery and navigation, not character movement simulation. A character must not be shown as currently present based only on a static assumption.

### Plans

A social calendar, accessed inside World. It can show:
- Invitations awaiting a response.
- Events the user accepted or joined.
- Upcoming dinners, group outings, concerts and other activities.
- Personal commitments relevant to the social circle.
- Past events and concise outcomes.
- Relevant developments that happened while the user was away.

Plans should feel like a useful social calendar, not an operations dashboard. The user should not see internal event lifecycle terminology.

### World behaviour and event continuity

The world is fictional and shared context for the recurring cast. It should feel coherent and lived-in without simulating every unseen minute. Use bounded, authored developments rather than unlimited autonomous activity.

An event may move through these internal stages:

1. **Proposed.**
2. **Invited**, when user participation is relevant.
3. **Responded to:** accepted, declined or unanswered.
4. **Scheduled** once enough details are confirmed.
5. **In progress.**
6. **Completed.**
7. **Outcome recorded.**
8. **Follow-up** through a conversation or later plan.

Not every event needs every stage. A spontaneous encounter may have no invitation. A declined invitation must never become attendance. An unanswered invitation stays unanswered.

A persisted event should be able to represent:
- Stable event ID.
- Title and short user-facing description.
- Category.
- Start and end time, including timezone.
- Place or meeting context, when relevant.
- Organizer and character participants.
- User invitation and participation state.
- Event lifecycle state.
- Source or trigger.
- Outcome summary.
- Related conversations and follow-up opportunities.

Participation rules:
- The user must be explicitly invited or offered a clear way to join.
- Accepting records participation; declining creates no guilt or punishment.
- Character attendance follows routines and event state.
- Do not invent excuses after the fact to patch continuity errors.
- Distinguish events the user joined from events they missed.
- Catch-up shows only relevant developments and never implies the user attended something they missed.
- Do not create unlimited events, background messages or notifications.

Initial event categories:
- Meals: lunch, dinner, coffee.
- Group outings: cinema, concert, exhibition, walk.
- Social gatherings: birthday, house gathering, celebration.
- Shared activities: market visit, cooking, game night.
- Personal commitments that affect availability or conversation.

The AI may draft dialogue or propose a structured event action. Application logic validates and persists the action. AI-generated text alone never changes event state.

## 2.3 Situations: curated practice

A situation is a user-authored practice experience with a clear context and a sequence of interactions. It may be everyday, social, funny, professional, challenging or inspired by a media moment.

### Expected user journey

1. Browse the available situation library.
2. Select a situation.
3. Choose an assistance level: no help, useful words and expressions, or read aloud.
4. Respond by text, audio recording or a ready-made answer when offered.
5. Continue through the next interaction until the situation is complete.
6. Receive useful learning feedback without turning the experience into a school test.

### Situation authoring

The user curates and creates the situations. The content should eventually use a reusable structure that can represent:
- Situation title and short premise.
- Context and initial prompt.
- A sequence of interaction turns.
- Character or role context, where relevant.
- Optional ready-made answers.
- Useful words and expressions.
- Prepared sentences for read-aloud practice.
- Completion condition.
- Optional learning notes and source/attribution information.

This is a proposed content model, not a claim that a situation-authoring tool exists. The exact authoring workflow, metadata, difficulty labels, media attribution process and feedback format still need definition.

The app should not assume automatic scenario generation is required. Do not copy copyrighted scripts, dialogue or clips from source media.

### Assistance and response are separate dimensions

| Dimension | Options |
| --- | --- |
| Assistance | No help; useful words and expressions; read aloud |
| Response | Typed text; recorded audio; ready-made answer when available |

A ready-made answer is not an assistance level. A situation may define which combinations make sense. For example, read-aloud practice requires a prepared sentence to speak; it is not a substitute for free-form text or audio response in every situation.

Practice durations of 2, 5, 10 or 20 minutes were previously considered. They are unvalidated options, not a fixed requirement.

## 2.4 French: learning review

The French area should bring together:
- Vocabulary encountered and saved.
- Useful expressions and natural alternatives.
- Grammar patterns and recurring gaps.
- Repeated mistakes with examples and source context.
- Naturalness, register and conversational appropriateness.
- Pronunciation, rhythm, fluency and speaking observations.
- Progress over time.
- Opportunities for spaced reinforcement and reuse.

Learning observations should link to their source message or situation response. Feedback should explain alternatives and nuance, not claim there is only one correct phrasing. The exact assessment and scoring methodology is undecided.

## 2.5 Voice experience

Voice is a product goal and must be designed in stages.

### Voice messages
- User records and sends audio.
- Audio is stored privately.
- Speech can be transcribed for dialogue and learning analysis.
- Characters can send voice messages.
- Audio and transcript retention must follow clear user controls.

### Live calls
- Low-latency spoken conversation with a character.
- Clear call state, interruption and reconnect handling.
- Short-lived provider credentials created server-side.
- Call summaries and approved learning observations after the call.
- No permanent provider secrets in the mobile app.

Voice notes and calls are not yet implemented.

---

# 3. Characters and world canon

## 3.1 Initial recurring cast

These five characters are the initial canon. Their detailed definitions are stored in the database. Do not let generated dialogue drift from established identity.

| Character | Profile | Social and dialogue direction |
| --- | --- | --- |
| **Camille, 27** | Event coordinator working in cultural events. | Lively, socially confident and a connector who organizes plans and knows people. |
| **Thomas, 29** | Sound technician and DJ. | Funny, impulsive and chaotic; fast, expressive voice; irregular concert and sound-work hours. |
| **Sarah, 30** | Freelance graphic designer. | Direct, opinionated and honest; concise, with dry humour. Often works from home or Atelier 17 and protects focused work time. |
| **Mehdi, 28** | Bookseller. | Thoughtful, reflective and nuanced; sometimes long-winded. Likes quiet café visits and occasional readings. |
| **Inès, 25** | Freelance photographer and illustrator. | Observant, creative and reserved; precise and understated. Has photography assignments, editing time and walks around the neighbourhood. |

Character routines are tendencies, not rigid schedules. Do not imply a character is available merely because the user opens a screen. Work, events and routines inform availability.

## 3.2 Relationship and character rules

- Characters have relationships with one another and with the user.
- Their jobs, histories, interests, flaws, speaking patterns and relationships remain consistent.
- Characters may disagree, dislike a place or have different opinions.
- Avoid forced positivity, flattery, constant questions and mechanical turn-taking.
- Do not invent shared history, promises, attendance or personal facts.
- Background conversations and events should be represented through bounded authored outcomes or persisted story beats, not uncontrolled simulation.

## 3.3 Setting

VIVRE begins in a fictional, walkable neighbourhood on the eastern side of central Lyon. It borrows the texture of the city but must not imply fictional streets or venues are real businesses.

The atmosphere is lived-in rather than tourist-facing: apartment courtyards, independent shops, cafés with regulars, a small market, a shared workspace and a public square.

**Tone:** contemporary, warm but not sentimental, socially observant and occasionally chaotic. Ordinary life is the main source of stories.

## 3.4 Canonical locations

### L'appartement
The group's informal social anchor: a lived-in shared apartment with a crowded kitchen, a living room used for dinners and movie nights, mismatched chairs, plants and a small balcony.

- **Story use:** dinners, last-minute plans, small arguments, celebrations and quiet conversations.
- Camille often organizes gatherings; Thomas brings chaotic ideas; Sarah comments on food and plans; Mehdi brings conversation; Inès notices details and sometimes photographs the space.
- It is a shared social base, not proof that every character lives there.

### Café des Amis
A neighbourhood café with outdoor tables, a familiar counter and regulars.

- **Story use:** casual encounters, catch-ups, neighbourhood news and spontaneous invitations.
- Mehdi sometimes reads; Sarah takes work breaks; Camille knows people; Thomas drops in unpredictably.
- Introduce staff and recurring regulars deliberately before making them named characters.

### Atelier 17
A small independent coworking studio in a converted ground-floor space, with shared desks, a meeting table, kitchenette and noticeboard.

- **Story use:** work-life stories, creative collaborations, deadlines and professional introductions.
- Sarah works here occasionally; Camille plans cultural projects; Inès may edit photographs here.
- It is not a school or language classroom.

### Le marché des Tilleuls
A compact open-air market on selected mornings, with produce, bread, cheese and seasonal goods.

- **Story use:** errands, food debates, discoveries and chance meetings.
- Do not present it as a daily market; event schedules must specify market days.

### Place des Tilleuls
A small public square with benches and trees, between the café, market and nearby streets.

- **Story use:** open-air conversations, chance encounters, community announcements and small public events.
- Large festivals belong at a separately defined venue, not spontaneously in this square.

## 3.5 World canon rules

- The neighbourhood and its venues are fictional. Never attach them to real addresses or claim they are real Lyon businesses.
- Initial locations are walkable; travel time is narrative context, not a navigation simulator.
- No character is permanently present at a location.
- Character presence must follow work, routines, invitations and persisted event state.
- New permanent locations, businesses, residents and landmarks must be added to this canon before becoming recurring facts.
- Do not dump the whole world bible into dialogue.
- No absence penalty. Catch-up is concise, relevant and guilt-free.

---

# 4. Learning philosophy and feedback

## Learning through conversation

Learning happens primarily inside ordinary social interaction. Characters introduce varied topics such as everyday life, work, culture, relationships, current interests, hobbies, ideas and unexpected situations.

Questions should invite explanation, storytelling, comparison, argument and personal opinion, not only short factual answers. The system should challenge users at the edge of their current ability without pretending adaptive difficulty exists before it is implemented.

## Feedback principles

- Respond to the meaning of the user's message first.
- Do not interrupt the social exchange with unsolicited correction.
- Link observations to the source message or situation response.
- Explain why an alternative sounds more natural or appropriate.
- Distinguish grammatical correctness from register, nuance and naturalness.
- Do not claim there is only one correct way to express an idea.
- Prioritize useful explanations and examples over intrusive scores.

Potential feedback dimensions:
- Grammar.
- Vocabulary.
- Naturalness and idiomatic expression.
- Register and conversational appropriateness.
- Fluency and ability to develop an answer.
- Pronunciation, rhythm and intonation.
- Listening comprehension, when measurable.

The weighting, scoring methodology and exact timing of feedback remain undecided.

## Learning observations and memory

The planned learning system should preserve useful observations rather than indiscriminately store every message:
- User language profile.
- Recurring grammar and vocabulary gaps.
- Useful expressions and examples.
- Pronunciation and fluency observations.
- Progress and evidence over time.
- Source references to the message or situation where the observation originated.

Saved expressions and spaced reinforcement are future capabilities, not currently complete features.

---

# 5. Technical architecture

## 5.1 Current implemented architecture

The following is the current implementation baseline, not a proposed future stack.

```text
Expo + React Native mobile app
            |
       Supabase client
            |
    Supabase Auth / Postgres
       |           |
   Realtime     RLS / RPC
       |
character-reply Edge Function
       |
Cloudflare Workers AI
```

**Mobile**
- Expo + React Native + TypeScript.
- Expo Router.
- Supabase JavaScript client.
- Custom React context and reducer for conversation state.
- iOS and Android targets.
- Expo web can be used for a phone-sized browser preview, but native builds are required to validate device capabilities.

**Backend**
- Supabase Auth.
- PostgreSQL.
- Row Level Security (RLS).
- Database functions and triggers.
- Private Supabase Realtime Broadcast.
- Supabase Edge Functions.

**AI provider**
- Cloudflare Workers AI, called server-side by the authenticated character-reply Edge Function.
- Current test model: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`.
- Provider and model settings must remain replaceable; check current provider documentation and pricing before making cost or availability assumptions.

There is currently no separate Fastify API service, Node background worker, Supabase Queue integration, TanStack Query or Zustand in the implemented application. Do not document these as existing dependencies or add them without a concrete product or reliability need.

## 5.2 Toolchain baseline

Current project baseline:
- Node.js 22.13+ on a supported even-numbered Node release.
- Corepack and pnpm 12.29.0.
- Expo SDK 58.
- React 19.3.
- React Native 0.88.

Use Expo's SDK-aware installer to align Expo-managed native packages. Do not independently upgrade React Native or Expo native modules outside the SDK compatibility matrix. Run Expo Doctor and TypeScript checks after dependency or native configuration changes.

## 5.3 Backend environment

The dedicated VIVRE Supabase project is provisioned in the Primary organization:
- Project reference: `cgqpatfmfrrdzmdtafui`.
- Region: Frankfurt (`eu-central-1`).
- Status last recorded in the roadmap: ACTIVE_HEALTHY.
- Eight versioned database migrations have been applied.

The publishable key may be used by the client with RLS as the security boundary. Never place a Supabase service-role key or AI-provider key in the mobile app or an `EXPO_PUBLIC_` variable.

## 5.4 Message and character-reply flow

The current live conversation slice works as follows:

1. The app persists the user's message first.
2. The authenticated Edge Function validates the caller's Supabase session and confirms message/conversation ownership.
3. PostgreSQL reserves an idempotent character turn with bounded attempts and per-user rate limiting.
4. The function loads authorized conversation context, active participants, character definitions and recent history.
5. Cloudflare Workers AI generates structured dialogue. The model has no database credentials and no direct database tools.
6. A protected Postgres function validates selected characters against actual conversation membership and atomically inserts their messages.
7. The message trigger updates the conversation and broadcasts replies to private subscribers.
8. Clients use persisted messages as canonical state and can refetch after reconnecting.

The first live direct conversation has been verified. Group behaviour and complete reconnect/recovery paths still need end-to-end testing.

## 5.5 Reliability boundary: durable background work

The current Edge Function uses `EdgeRuntime.waitUntil` to continue generation after a request is accepted. This is **not a durable queue** and does not guarantee delivery, retry or recovery if execution is interrupted.

The current turn ledger provides idempotency, bounded attempts and per-user rate limits, but does not by itself guarantee every accepted job will eventually finish.

Before relying on autonomous event activity or unattended World progression, add durable job processing with:
- Persistent job records and explicit states.
- Atomic claiming and a lease or visibility timeout.
- Retry policy with backoff and terminal-failure handling.
- Idempotent handlers and state transitions.
- Recovery of work abandoned by interrupted execution.
- Operational visibility into job age, attempts and failures.

Do not automatically introduce a separate Node service or queue product. Evaluate the simplest reliable option within the existing Supabase architecture first.

## 5.6 Target domain boundaries

These are logical responsibilities to introduce incrementally. They are not all implemented:

1. **Identity:** accounts, profiles, preferences and entitlements.
2. **World:** per-user world instances, bounded progression and locations.
3. **Characters:** shared definitions and per-world character state.
4. **Relationships:** user-character and character-character relationships.
5. **Conversations:** individual and group threads, messages and receipts.
6. **Events:** invitations, decisions, attendance, outcomes and transitions.
7. **Memory:** structured facts, episodic history, summaries and retrieval.
8. **Learning:** language profiles, observations, saved expressions and reinforcement.
9. **Situations:** user-authored situation content, interaction progression, response modes and completion.
10. **Voice:** audio assets, transcription, generated speech and live sessions.
11. **Notifications:** preferences, schedules and push delivery.
12. **Usage:** provider usage, budgets and product entitlements.

Keep these as modules in a modular backend unless measurable scale or team boundaries justify separate services.

## 5.7 AI orchestration rules

AI providers are accessed only through server-side code.

Intended pipeline:
1. Persist and validate the user's message.
2. Load conversation participants and relevant social context.
3. Retrieve relevant character, relationship, event and learning context.
4. Generate candidate dialogue and, where needed, structured proposed actions.
5. Validate proposed actions against application rules.
6. Persist messages and validated state transitions.
7. Publish updates through private Realtime.
8. Run language analysis separately so it does not interrupt the conversation.

AI output is untrusted input. It cannot execute arbitrary SQL or directly write protected application state.

## 5.8 Memory architecture

Planned structured memory types:
- User memory.
- Character memory.
- Relationship memory.
- Episodic memory.
- World and event memory.
- Language memory.

Structured memory is the canonical record; semantic retrieval is supplementary. Extract useful memories, not every raw message. Store source references and confidence so an inference is not silently promoted into a fact.

Memory writing and retrieval are not yet a complete implemented system. Recent conversation history is not a substitute for durable long-term memory.

## 5.9 Security and privacy

- Enable RLS on exposed user-owned tables.
- Use explicit ownership predicates, not merely authenticated-role checks.
- Keep service-role and AI-provider secrets server-side.
- Use private storage buckets and controlled access.
- Isolate every user's world, conversations, relationships and memories.
- Treat user messages, generated text and retrieved memories as untrusted prompt content.
- Persist messages and important state before broadcasting.
- Provide account deletion, data export and audio-retention controls.
- Use short-lived credentials for realtime voice providers.
- Maintain isolated development, staging and production environments before public launch.
- Never point local development at production data unintentionally.

## 5.10 Architectural non-goals

- No microservices until a measurable scaling or team boundary justifies them.
- No 3D simulation engine in the initial product.
- No autonomous agents with unrestricted database access.
- No unlimited background generation.
- No dependency on one AI model provider.
- No new infrastructure just to match a future-state architecture diagram.

---

# 6. Confirmed decisions and open questions

## Confirmed product and architecture decisions

1. **Native cross-platform app:** iOS and Android from one Expo + React Native codebase.
2. **Hybrid visual identity:** familiar, compact messaging alongside richer visual discovery and event screens.
3. **Supabase for the MLP backend:** Auth, PostgreSQL, RLS, Realtime and Edge Functions.
4. **PostgreSQL is the source of truth:** Realtime delivers updates; it is not message persistence.
5. **AI proposes; application validates:** AI-generated state changes must be validated by application logic.
6. **Each user owns an isolated world:** character definitions may be shared, but world instances, relationships, memories and conversations are scoped per user.
7. **Separate social dialogue from language analysis:** the character responds to meaning; learning feedback runs separately.
8. **Bounded, event-driven world progression:** authored event templates and bounded AI improvisation, not continuous autonomous simulation.
9. **Replaceable AI providers:** provider-specific types stay out of domain logic.
10. **Voice is a first-class product goal:** voice notes and live calls are planned, staged capabilities.
11. **World contains Neighbourhood and Plans:** Neighbourhood is discovery; Plans is the social calendar.
12. **Four main pillars:** Inbox, World, Situations and French.
13. **Situations are user-curated:** the user chooses and creates the ready-made practice content.
14. **Learning through meaningful social challenge:** conversation should develop thinking and expression, not only grammar accuracy.
15. **Purple/lavender visual identity:** the approved reference replaces the earlier forest-green visual direction. Preserve the five-position navigation layout and four actual destinations.

## Open product decisions

- How the user first joins the existing social circle.
- Exact first-run onboarding and how much of the World is introduced at once.
- Which character-initiated messages are appropriate, and how often they occur.
- How learning difficulty is inferred and adjusted.
- When and how feedback appears in the French area.
- Situation content schema and the user's authoring workflow.
- How situation difficulty and progression are represented.
- Which help/response combinations each situation supports.
- How ready-made answers are authored and when they appear.
- Whether situation completion triggers a recap, assessment or saved learning observations.
- Exact voice-note and live-call experience.
- Feedback scoring methodology, if any.
- Subscription prices, tier names and usage limits.
- Whether users can propose their own social events in the first release.
- How invitations are delivered and notification frequency is controlled.
- Whether users can edit or cancel an accepted plan.

## Open technical decisions

- Which durable job/queue approach best fits the existing Supabase architecture.
- How the structured memory system is persisted and retrieved.
- How the language analysis pipeline is evaluated and versioned.
- Which providers power transcription, generated speech and live calls.
- How development, staging and production environments are separated.
- Production monitoring, moderation and provider evaluation strategy.

---

# 7. Implementation status and roadmap

This section is the working checklist. Keep it current as code is changed and verified. A product requirement can be designed before it is implemented. Mark work done only after the relevant end-to-end path is tested.

## 7.1 Product and design foundation

- [x] Repository created.
- [x] Product direction documented.
- [x] Architecture baseline documented.
- [x] Architecture decisions recorded.
- [x] Initial character canon created.
- [x] Initial World and location canon created.
- [x] Update navigation to Inbox, World, Situations and French. Manually verified on device.
- [x] Move Plans inside World. Manually verified on device.
- [ ] Design the dedicated Situations library and practice flow.
- [ ] Define the user-authored situation content format.
- [ ] Decide how the user first joins the existing social circle.
- [ ] Define and document the app-wide visual design system.
- [ ] Audit and redesign all existing screens using the shared system.
- [ ] Verify visual consistency and responsive behaviour across the app.
- [ ] Confirm app-store developer accounts and identifiers.

## 7.2 Mobile application foundation

- [x] Expo + React Native app structure.
- [x] Expo Router configured.
- [x] Initial design tokens.
- [x] Inbox screen.
- [x] Initial Neighbourhood screen.
- [x] Initial Plans screen.
- [x] Initial Language screen.
- [x] Individual and group conversation routes.
- [x] Conversation composer and local preview state.
- [x] Environment variable template.
- [x] pnpm lockfile committed.
- [ ] Run Expo Doctor and TypeScript checks after latest location-screen changes.
- [ ] Configure native Expo development builds.
- [ ] Test on at least one iOS and one Android device.

## 7.3 Backend and identity

- [x] Supabase client with secure mobile session storage.
- [x] Email/password sign-in and sign-up screens.
- [x] Initial PostgreSQL schema and RLS migrations.
- [x] Idempotent per-user World initialization function.
- [x] Initial character definitions and conversation seeding.
- [x] Private conversation Broadcast authorization policy.
- [x] Dedicated VIVRE Supabase project provisioned in Primary.
- [x] All eight versioned database migrations applied.
- [x] Structural RLS policies, RPC privileges, message trigger and migration history checked.
- [ ] Verify cross-user isolation with two test accounts.
- [ ] Verify Auth session persistence on iOS and Android.
- [ ] Add audit and operational logging.

**Recorded backend state (16 December 2026):** project `cgqpatfmfrrdzmdtafui` was reported ACTIVE_HEALTHY in Frankfurt (`eu-central-1`) under Primary. Eight migrations were applied. Seven public tables had RLS enabled; five character definitions were seeded; private conversation Broadcast authorization and the message trigger were active. The internal character-turn ledger had RLS enabled with no direct client access. The privileged World initializer was stored in `app_private` behind an authenticated invoker-mode public RPC. Structural checks confirmed anon could not execute it. Cross-user isolation and real-device end-to-end tests remained pending. Recheck live project state before relying on this historical status.

## 7.4 Inbox and social conversations

- [x] Inbox and conversation-list UI.
- [x] Individual and group conversation UI.
- [x] Supabase conversation repository.
- [x] Persist user messages before requesting character replies.
- [x] Private Realtime subscription path.
- [x] Authenticated character-reply Edge Function deployed.
- [x] Cloudflare Workers AI secrets configured server-side.
- [x] First live direct conversation verified.
- [x] Idempotent character-turn ledger, bounded attempts and per-user rate limiting.
- [x] Character typing/status broadcasts and reply delivery UI.
- [ ] Verify persistence across app restarts and reconnect recovery.
- [ ] Verify duplicate suppression and Realtime delivery end to end.
- [ ] Verify group conversation behaviour.
- [ ] Add robust read receipts and unread state.
- [ ] Add message pagination and attachment handling.
- [~] Refine Inbox visual hierarchy, conversation rows, search and loading/empty/error states. Initial redesign committed; runtime verification pending.
- [~] Polish primary bottom navigation while preserving the existing palette and four-pillar structure. Icons, active-state treatment and spacing committed; runtime verification pending.
- [ ] Verify Inbox and navigation refinements on an actual mobile device.

**Current dialogue boundary:** direct conversations require one character reply. Group conversations can produce one or two character replies, with silence permitted where appropriate. Long-term memory writing, event-triggered dialogue and durable job recovery are not complete.

### Phase 2 UI refinement: VIVRE app-wide design system and redesign

**Objective:** Establish one coherent, modern visual system for the entire VIVRE application, then apply it consistently across existing and future screens. The visual references are the clarity, restraint and craft of Notion and Claude, adapted to a human, social product rather than copied.

**Visual direction**
- Adopt the approved purple/lavender visual direction from the reference design, replacing the previous forest-green direction.
- Use warm off-white and neutral surfaces as the foundation, with lavender/purple as the primary accent and active-state colour. Keep contrast accessible and use stronger purple selectively rather than saturating every surface.
- Let typography, alignment, spacing and hierarchy do most of the visual work.
- Prefer restrained borders and subtle surface distinctions over stacks of rounded cards.
- Remove decorative elements that do not communicate meaning or support an interaction.
- Keep the result warm, human, calm, modern and recognisably VIVRE.
- Do not copy Notion's or Claude's branding, layouts or product metaphors.

**Design system**
- Define typography roles, sizes, weights and line heights.
- Define colour roles and accessible contrast expectations using the existing palette.
- Define spacing, layout, sizing, radii, borders and elevation rules.
- Standardise buttons, inputs, search, navigation, cards, lists, avatars, badges and feedback states.
- Define interaction states, motion principles, loading, empty, error, disabled and pressed states.
- Make reusable components the default so screens do not drift visually.

**Application-wide scope**
Apply the system consistently to:
- Authentication and onboarding.
- Primary navigation and app shell.
- Inbox and conversation lists.
- Individual and group conversations, including composer and message states.
- World, Neighbourhood, location details and Plans.
- Situations library, situation details and practice flow.
- French learning, review and progress screens.
- Settings, profile and account-related screens.
- Future screens and shared components.

**Implementation approach**
1. Audit existing screens, shared components and design tokens.
2. Define and document the design system before broad screen-by-screen changes.
3. Refine shared primitives and navigation first.
4. Redesign each existing screen using the shared system, preserving its product behaviour.
5. Verify responsive layouts, accessibility, and real-device rendering.

**Constraints**
- No changes to product architecture, navigation structure or feature scope as part of visual redesign.
- Do not remove existing functionality to simplify a screen.
- Existing Phase 2 Inbox reliability requirements remain in scope.
- Verify visual consistency across the full app, not only the Inbox.
- Mark screens complete only after their key states and device rendering have been checked.

## 7.5 World, relationships and events

- [x] Initial fictional setting and five recurring locations defined.
- [x] Basic static place-detail screens.
- [ ] Complete event lifecycle implementation: proposal, invitation, response, participation, outcome and follow-up.
- [ ] Define which events are user-visible and how they appear in Plans.
- [ ] Connect places, activities, events and character context.
- [ ] Implement persistent user-character relationship state.
- [ ] Implement character-character relationship state.
- [ ] Implement structured memory and relevant retrieval.
- [ ] Implement durable background jobs, retries and recovery before relying on autonomous progression.
- [ ] Implement bounded World progression and catch-up summaries.
- [ ] Connect Neighbourhood discovery to persisted event and character state.
- [ ] Connect Plans to persisted invitations, commitments and outcomes.

## 7.6 Situations

- [x] Add Situations as a top-level navigation destination. The current screen is a placeholder; the practice experience remains outstanding.
- [ ] Build the curated situation library.
- [ ] Define and implement the situation content schema.
- [ ] Support user-authored situations and content updates.
- [ ] Build situation detail and start flow.
- [ ] Add assistance-level selection: no help, useful words and expressions, read aloud.
- [ ] Add typed text responses.
- [ ] Add audio recording and response submission.
- [ ] Add optional ready-made answers.
- [ ] Support multi-turn progression through a situation.
- [ ] Define and implement situation completion.
- [ ] Connect situation responses to learning observations.
- [ ] Add a recap or feedback experience.

## 7.7 French learning intelligence

- [ ] Define the user's language profile and initial level.
- [ ] Track communication observations with source-message references.
- [ ] Identify recurring grammar and vocabulary gaps.
- [ ] Evaluate naturalness, register and conversational appropriateness.
- [ ] Adapt question complexity and conversational challenge to demonstrated ability.
- [ ] Add optional contextual hints and useful expressions.
- [ ] Add read-aloud practice for pronunciation, rhythm and intonation.
- [ ] Add saved expressions and spaced reinforcement.
- [ ] Add comparable speaking and communication assessments.
- [ ] Design feedback presentation so it does not interrupt ordinary conversation.

## 7.8 Voice

- [ ] Audio recording and playback.
- [ ] Private audio storage.
- [ ] Incoming character voice notes.
- [ ] Outgoing user voice notes.
- [ ] Speech transcription.
- [ ] Live voice session.
- [ ] Call state and interruption handling.
- [ ] Call summaries and learning observations.
- [ ] Voice privacy and retention controls.

## 7.9 Full product systems

- [ ] Push notifications and preferences.
- [ ] Offline cache and draft recovery.
- [ ] Account and privacy controls.
- [ ] Subscription entitlements.
- [ ] Usage budgets and cost reporting for model requests.
- [ ] Error monitoring and analytics.
- [ ] Accessibility and localization checks.
- [ ] App Store and Google Play release preparation.

## 7.10 Quality and launch

- [ ] Character consistency evaluation.
- [ ] Group conversation evaluation.
- [ ] Memory and event continuity evaluation.
- [ ] French naturalness and challenge-quality evaluation.
- [ ] Situation quality and completion evaluation.
- [ ] Audio and latency evaluation.
- [ ] Security review and two-account isolation tests.
- [ ] iOS and Android end-to-end testing.
- [ ] Closed beta.
- [ ] Learning outcome evaluation.
- [ ] Public launch readiness review.

---

# 8. Product quality and success measures

## Quality bar

- Characters are distinguishable without relying on names or avatars.
- A group conversation feels like a group, not five separate chatbots.
- Characters bring varied topics and challenge the user's thinking and expression.
- Important promises, preferences and event decisions persist.
- The user can understand relevant developments after time away.
- Neighbourhood and Plans create useful opportunities without exposing internal simulation mechanics.
- Situations feel authored, coherent and worth completing.
- Users can choose the amount of help and a response method appropriate to the situation.
- Feedback explains natural alternatives without claiming only one phrasing is correct.
- The app is reliable on both iOS and Android.

## Engagement measures

- Meaningful French communication moments per weekly active user.
- Return rate to existing conversations.
- Participation in group conversations and events.
- Situation starts and completion rate.
- Voice-note usage and completed calls.
- Character and storyline continuity.

## Learning measures

- Independent responses without hints.
- Reuse of previously encountered expressions.
- Reduction in recurring errors.
- Ability to respond to unfamiliar questions and topics.
- Speaking duration, fluency and listening comprehension on comparable tasks.
- Performance across similar situations over time.

Engagement is not proof of learning. VIVRE must measure both.

---

# 9. Working method and development rules

Implement vertically. Each feature should include:
- UX and interaction states.
- Domain model and contracts.
- Database changes where needed.
- Backend authorization and validation.
- Mobile implementation.
- Loading, empty, error and offline states.
- Tests and verification.

Do not mark a feature complete because its screen renders. It is complete when the full user journey works reliably.

### Repository and environment commands

Prerequisites:
- Node.js 22.13+ on a supported even-numbered Node release.
- Corepack and pnpm 12.29.0.
- Git.
- Chrome for the phone-sized laptop preview.
- Expo development build tooling for real iOS/Android device testing.

Install dependencies:

```bash
corepack enable
pnpm install
```

Configure Supabase:
1. Run `supabase init` if local CLI configuration is missing.
2. Link the repository: `supabase link --project-ref cgqpatfmfrrdzmdtafui`.
3. Check migration alignment: `supabase migration list`.
4. Copy `apps/mobile/.env.example` to `apps/mobile/.env` and use the project's URL and publishable key.
5. Keep Cloudflare Workers AI credentials in Supabase Edge Function Secrets. Never put them in the mobile app.
6. If needed, install SDK-matched web preview packages: `pnpm --filter @vivre/mobile exec expo install react-dom react-native-web @expo/metro-runtime`.

Run the phone-sized browser preview:

```bash
pnpm dev:web
```

Open Chrome DevTools, enable Device Toolbar and select a phone viewport. Keep the device toolbar enabled while testing.

Run the native app:

```bash
pnpm dev:mobile
```

Use a native development build to validate microphone, audio, notifications and other native capabilities.

## Permanent engineering principles

1. PostgreSQL is the source of truth for persistent messages and application state.
2. The mobile client never mutates protected World state without server-side authorization.
3. AI output is untrusted until validated by application logic.
4. Each user's conversations, World, relationships and memories are isolated.
5. Messages persist independently of Realtime connections.
6. Event transitions are structured, validated and idempotent.
7. Learning analysis must not interrupt social dialogue.
8. The World exists to create meaningful French interactions; users do not manage its simulation.
9. Product decisions, migrations and prompts are version-controlled.
10. Do not claim a feature is live until the complete user journey is verified.