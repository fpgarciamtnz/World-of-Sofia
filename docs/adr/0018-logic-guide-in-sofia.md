# ADR 0018: The Logic Guide Lives In Sofia

## Status

Accepted, 2027-01-01. Completes [ADR 0016](0016-logic-stays-a-guide.md), and replaces its line "no other skill takes it in".

## Context

ADR 0016 left logic as a guide, because the skill did not win by the rule fixed before its test, and said that the user could decide otherwise. The user confirmed it on 2027-01-01 and asked for the guide to be included in Sofia. Until then no skill opened it, so asking for it by name reached nothing.

## Decision

- **One reference in Sofia**, `skills/sofia/references/logic.md`. It is not a specialist and has no row in the family table.
- **It is opened in two cases**: the user asks for it, or a smaller model will write screens, notices, or reports. The second is where the evaluation saw it help. A large model found everything alone, so it is not part of any phase.
- **Short and plain**: the question, five steps, one example, and nine questions for when that one is not enough. The names of the concepts stay in a column, to look them up.
- **The fault of round 4 is addressed in the text**: what the piece gives as known is not doubted here.
- **Descartes does not change.** Where a fact comes from is still its work.

## Consequences

- Sofia's own file grows by one short section. The guide costs nothing until it is opened.
- This text is not the one that was tested. Its effect has not been measured.
