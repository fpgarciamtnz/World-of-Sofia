# ADR 0016: Logic Stays A Guide

## Status

Accepted by the rule fixed before the test, 2026-12-29. Confirmed by the user on 2027-01-01, who also placed the guide inside Sofia: see [ADR 0018](0018-logic-guide-in-sofia.md), which replaces "no other skill takes it in".

## Context

The user wanted a skill for logic, separate from the others: it looks at the step between what is known and what is said and done. It does not verify, which is the work of Descartes, but makes sure that the content could be well built. Its question: if what I know is true, could what I say be false?

A skill costs tokens on every load and makes the family larger, so the condition was set first: it would be a skill only if it wins without spoiling good sentences. A tie leaves it as a guide.

## Decision

- **No logic skill joins the family.** In [the evaluation](../evaluations/check-conclusions-toulmin/README.md) it ties with a large model, which finds everything alone. With a small one it wins one round, loses another by false alarms, and misses the third by one.
- **The tested text is kept** in [the evaluation's folder](../evaluations/check-conclusions-toulmin/tested-skill.md), not under `skills/`, where the session hook would link it and `npx skills add` would offer it.
- **No other skill takes it in.** The text was tested as an independent skill, so nothing is known about adding the question to Descartes or to another one.

## What the draft had settled

- **The border.** Logic takes the facts as given and looks at the step. Descartes looks at whether something is behind each piece. The false alarms of round 4 come from crossing that border.
- **Eight rules came in, five stayed.** The question, looking for a case, "no" against "could not look", putting one's own findings to the same question, and the smallest change. Three are about observing somebody's work without touching it, and belong to that: keep notes elsewhere, write first how you would do it, and note what they did better.
- **The name** was provisional. Stephen Toulmin, in *The Uses of Argument* (1958), asks what one has to go on and how one gets from there to the claim, and gives a place to the exceptional circumstances that would defeat it. That is what the draft does with a case. The question itself is older: it is the classical idea of what follows from what. He was read through [a paper that quotes him](https://www.ai.rug.nl/~verheij/publications/pdf/toulmin2009.pdf), not in the book.

## Consequences

- Nothing changes in the skills, in Sofia's family table, or in the README.
- What is known and may be of use: a small model that writes screens and messages made far fewer unsupported claims with this text (7 of 48 against 23 alone, in round 5).

## If it becomes a skill anyway

That would be a choice to pay for one good use, not a result of this test.

1. Choose the name and move `tested-skill.md` to `skills/<slug>/SKILL.md`, changing `name` and the title.
2. Add its `README.md` and `skill.meta.json`, and the slug to `scripts/lib/skills.test.mjs`.
3. Add its row to the family table in `skills/sofia/SKILL.md` and to both tables in the root `README.md`.
4. Mend the round 4 fault, where the skill doubts what the piece gives as known. The new text would be untested.
