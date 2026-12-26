# Make It Core Aquinas

Philosopher idea: Aquinas tells essence, what makes a thing what it is, from accident, what merely happens to it, and here that distinction becomes a way of working: take a thing apart, keep what it cannot lose, and dress it at the end.

Practical use: Use when an idea, goal, or scope is unclear, when a finished text, page, plan, or skill is hard to judge, or before a rebuild. It inspects the material block by block, along with the decisions already made, and leaves a cores document: what the thing really says, taken apart into numbered atoms that each say what they are and where they come from.

## How it works

- **An atom** is one single thing said, which can be affirmed or denied whole. **A core** is what several atoms say together.
- Every atom answers three questions: what place it has (essential or detail), what backs it (possible, confirmed, or repeated), and whether it sets a rule (rule or exception).
- **You bring something finished**: Aquinas takes it apart and proposes the cores, and you correct them in your words.
- **You bring only an idea**: Aquinas asks for the core and waits. Its reading comes after yours.
- The text, page, plan, or code is made at the end, from the cores.

> "My grandmother's bread comes out better because she lets it rest all night, although in August it sometimes spoils."

That sentence holds five atoms, and they do not fit: the same night that improves the bread spoils it in August. The one that gets in the way shows what nobody said, that the dough has to reach the right point. The format, with this example filled in, is in [references/cores-document.md](references/cores-document.md).

## What it leaves

- The cores document: `.agents/aquinas/<subject>.md`, or a private drop for whoever works on Drop. One per piece of work, updated each time.
- Terms and decisions that outlast the work: `.agents/CONTEXT.md` and `.agents/adr/`.
- Lessons about how you work: `.agents/aquinas/learned.md` for one project, the harness's memory for all of them, and `~/.agents/aquinas/drop-signs.md` for signs counted in your Drop comments. Durable ones wait for your review.

## Learning from your corrections

A preference counts once per independent origin, however many comments it draws, and becomes a rule only when you say so. To find the origin of a Drop comment it relies on Implicit Explicit Ortega, and asks the same two questions itself when Ortega is not installed.

## Relationship to Audit Plan Descartes

Aquinas says what a thing means, and Descartes judges whether a plan can be trusted. The cores document is what passes between them: essential atoms and rules to preserve, details that are not constraints, and possible atoms that are still assumptions.

## Before it was called this

Until version 1.0.0 this skill was Grill Me Aquinas, adapted from `grill-with-docs` at `https://github.com/onmax/skills/tree/main/skills/grill-with-docs`. It keeps from there the habit of checking code and documents before asking, and of asking one question at a time.

## Distribution boundary

This folder is self-contained. The definitions for newcomers are in `docs/guides/aquinas-in-plain-words.md` of the source repository, and the philosophy behind them in `docs/guides/make-it-core-aquinas.md`; the skill needs neither at runtime.
