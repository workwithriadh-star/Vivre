# VIVRE Event and Social Activity System

**Status:** Product and domain design v1  
**Scope:** First implementation of invitations, shared activities and the Plans experience

## Purpose

Events give the social world reasons to move. They create shared experiences that characters can discuss before, during and after an activity, and give the user meaningful opportunities to participate in French.

The event system is a backstage world capability. Users should experience invitations, plans, conversations and outcomes. They should not see internal simulation states, scheduling jobs or orchestration details.

Events are not isolated language exercises. They are social experiences that can naturally create language-learning opportunities.

## User-facing experience

### Neighbourhood

The Neighbourhood map helps users discover:
- Places and their atmosphere.
- Activities associated with those places.
- Events taking place there.
- Characters associated with or attending those places.
- Opportunities to participate.

A place can have recurring activities and occasional events. The UI should distinguish a general place association from confirmed attendance at a specific event.

### Plans

Plans is the user's social calendar. It can contain:
- Invitations awaiting a response.
- Events the user accepted or joined.
- Upcoming dinners, group outings, concerts and other activities.
- Relevant personal commitments.
- Past events and concise outcomes.
- Developments that happened while the user was away, when they matter to the user.

The calendar should be readable at a glance. It should not expose internal event lifecycle terminology.

## Event lifecycle

An event is a persistent social occurrence with a defined time window, place or meeting context, participants and outcome.

Suggested lifecycle:

1. **Proposed:** A character or authored world beat proposes an activity.
2. **Invited:** The user receives an invitation, if participation is relevant.
3. **Responded:** The user accepts, declines or leaves the invitation unanswered.
4. **Scheduled:** The event has enough confirmed details to appear as an upcoming plan.
5. **In progress:** The event is happening in the world. This state does not require real-time simulation.
6. **Completed:** The event has ended.
7. **Outcome recorded:** Important outcomes, decisions and follow-up hooks are persisted.
8. **Follow-up:** Characters may refer to the event, share reactions or propose something that follows from it.

Not every event needs every state. A spontaneous encounter may have no user invitation. A declined invitation should not create a false attendance record.

## Event categories

Initial categories should be deliberately small:
- Meals: dinner, lunch, coffee.
- Group outings: cinema, concert, exhibition, walk.
- Social gatherings: birthday, house gathering, celebration.
- Shared activities: market visit, cooking, game night.
- Personal commitments: a character's work shift, appointment or obligation when it affects availability or conversation.

Avoid creating many categories before the basic lifecycle works.

## Required event information

A persisted event should be able to represent:
- Stable event ID.
- Event title and short user-facing description.
- Category.
- Start and end time, including timezone handling.
- Place or meeting context, when applicable.
- Organizer.
- Character participants.
- User invitation/participation state.
- Event lifecycle state.
- Relevant source or trigger.
- Outcome summary.
- Links to related conversations and follow-up opportunities.

Do not store generated prose as the only source of truth for participation, timing or outcome.

## Participation rules

- The user must be explicitly invited or offered a clear way to join.
- Accepting an invitation records the user's participation.
- Declining must not create guilt, social punishment or repeated pressure.
- An unanswered invitation remains unanswered; do not silently convert it into acceptance.
- Character attendance must follow established routines and event state.
- Characters who cannot attend may have a plausible reason, but do not invent one after the fact merely to patch a continuity error.
- The user should be able to understand what happened if they were away.
- Do not generate an unlimited stream of events or notifications.

## Relationship to conversations

Events can create conversation opportunities:
- Before: invitations, planning, preferences, anticipation and negotiation.
- During: group conversation or short event-related updates where appropriate.
- After: stories, opinions, disagreements, photos or voice notes in a later phase, and follow-up plans.

Characters may discuss events without the user being present. However, background conversations should be represented through bounded authored outcomes or persisted story beats, not an uncontrolled simulation of every message between characters.

The AI may draft dialogue or propose a structured event action. The application validates the action and persists it. AI text alone never changes event state.

## Continuity and memory

Persist only details that can matter later:
- User acceptance or decline.
- Confirmed time and place.
- Actual participants.
- Important decisions or changes.
- Meaningful outcomes.
- Promises or follow-up commitments.

Connect event facts to the conversations and characters that produced them. Avoid turning every minor detail into permanent memory.

## Catch-up after absence

When the user returns:
- Show only developments relevant to them.
- Summarize important changes in natural language.
- Distinguish events they joined from events that happened without them.
- Do not imply the user attended something they missed.
- Do not punish or guilt the user for being away.
- Let the user re-enter the social flow through a conversation or upcoming invitation.

## Initial implementation boundary

The first implementation should support:
1. A small number of authored event templates.
2. Persisted event instances.
3. Invitations and accept/decline responses.
4. Upcoming and past event views in Plans.
5. Event place and participant associations.
6. A concise outcome record.
7. A character follow-up conversation that uses the recorded outcome.

Do not start with autonomous event generation, complex recurring calendars, real-time presence simulation or a large event taxonomy.

## Open decisions

- How the user first becomes part of the existing social circle.
- Whether users can propose their own events in the first release.
- Which event categories are included in the first working slice.
- How invitations are delivered and notification frequency is controlled.
- Whether and how users can edit or cancel an accepted plan.
- How much of a missed event's outcome should be shown in Plans versus a character conversation.
