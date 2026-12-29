# ADR 0017: Descartes Follows Every Piece To Its Origin

## Status

Accepted, 2026-12-29. Replaces what `audit-plan-descartes` does with essence claims in [ADR 0002](0002-essence-fit-planning-audit.md) and the ledger named in [ADR 0004](0004-few-coordinated-skills.md). The pairings with Magallanes and Aquinas stay. Number 0016 is left free for work under way on another branch.

## Context

Descartes grew from about 80 words to 862, with two references. It sorted claims into labels (`Foundation-Fact`, `Foundation-Constraint`), offered an audit with a two-button question, and added rules for cutting scope, for Magallanes voyages, and for reading a drop back. Taking it apart with Make It Core Aquinas gave 38 atoms and no clear answer to what the skill is for.

The user settled it on 2026-12-29: every piece of a plan has to have evidence, and once the whole piece exists, one goes back step by step, asking whether it comes from there and what that needs in turn, until reaching Aristotle's unmoved mover.

## Decision

- **One job**: follow each piece of a plan back, place by place, to something that needs nothing else. What cannot be followed is not known.
- **Two directions.** Backward from the finished piece, as the user said, and forward from the request, because walking only backward cannot show what was asked for and got lost.
- **Three ends**: the user's own words, for what the user wants; something seen directly; a law or another outside limit in its own text. A document that does not say where it got something is not an end, even when an agent of this family wrote it.
- **Faults in plain words**: from nowhere, not what the place says, missing, dropped. The labels are gone.
- **What leaves**: the ledger, the labels, the two-button question, the plan-mode steps, and both references. **What stays, folded in**: a limit needs a source, a cut is a dropped request whose reason needs its own chain, a drop is checked as Drop stored it, and a cores document is part of the request.
- **What it leaves to others**: whether an argument is valid. This skill asks only whether something is behind each piece.
- The voyage's own rules live in Magallanes, which keeps one list of limits and claims with their sources.
- The name does not change.

## Consequences

- The skill is one file of 608 words.
- A large model finds the same faults without the skill, and a smaller one does not: see [the evaluation](../evaluations/descartes-origins/README.md). Its use with a large model is to make the walk happen before somebody builds on a plan, and that use has not been measured.
- `auditar-pec`, in the Kiko-skills repository, still speaks of the ledger and the question, and has to be updated there.
