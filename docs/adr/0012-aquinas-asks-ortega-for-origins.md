# ADR 0012: Aquinas Asks Ortega For The Origin Of A Sign

## Status

Accepted, 2026-12-07. Adds a pairing between two specialists, an exception ADR 0004 allows.

## Context

Grill Me Aquinas 0.4.0 learns the user's preferences by counting signs in their Drop review comments, once per drop. The user pointed out that a sign repeats for two different reasons. A foundational mistake keeps drawing the same comment wherever the work stands on it, so its repeats are one piece of evidence. The same sign drawn by unrelated mistakes is the valuable case: evidence of one preference across different contexts and origins. Counting per drop mixes the two, and the user asked which skills could help understand signs without adding confusion.

## Decision

- Aquinas counts a sign once per independent origin, not per comment or drop. A root that keeps appearing is reported separately, as a repair to whatever it came from.
- It finds each origin with `implicit-explicit-ortega`, asking two questions: what the work took for granted that the comment broke, which is the origin, and what the user takes for granted that made the break visible, which is the sign. This is Ortega's own idea that a doubt is a hole in a belief, so no new method was needed. When Ortega is not installed, Aquinas asks the same two questions itself, so the skill still works when copied alone.
- No other specialist was added. Descartes would check evidence already sorted, Kondo would judge whether to cut rather than why a comment was made, and Ciceron reads messages for their audience rather than for their origin. Each would add a step without separating roots from independent evidence.
- Ortega is unchanged and still names no skill. Sofia's list of pairings inside the specialists names this one.

## Consequences

- An origin that is unclear is recorded as unknown, because a wrong merge hides independent evidence and a wrong split invents it.
- A sweep takes longer, since each comment carrying a sign gets an origin.
