# ADR 0015: Aquinas Works On Cores, In Plain Words

## Status

Accepted, 2026-12-26. Renames `grill-me-aquinas` to `make-it-core-aquinas` and changes its job. Replaces the vocabulary of [ADR 0002](0002-essence-fit-planning-audit.md) and keeps its pairing with Descartes.

## Context

Grill Me Aquinas clarified a request by asking questions, then sorted what it learned into essence, accident, potency, act, habit, law, and prudential exception. Two things did not work.

- **The names.** The user reported that they confuse anyone who is not an expert or lacks the context, and asked for words that are easier to recognize, even if less exact, and for guides that define them.
- **The job.** In real work the user had stopped working on paragraphs. They took texts apart into atoms (*átomos*), one single thing said each, gathered them into cores (*núcleos*), and left the wording for the end. Taking the old skill apart the same way showed that nothing in it covered this: it went from understanding the request straight to a handoff.

The user asked for the skill to become a way of working, where every use leaves a document in the format they had been using for cores, and for a name that says what it does, since grilling no longer describes it.

## Decision

- **Every use leaves one cores document**, updated on later uses, in the format of `references/cores-document.md`. It is also the handoff to Descartes or whoever continues, so the separate handoff lists are gone.
- **Who says the core first depends on what the user brings.** With something finished, Aquinas takes it apart and proposes the cores. With only an idea, it asks and waits, so that the user says their own core instead of correcting one. The user confirmed this on 2026-12-26.
- **Three questions replace the list of seven classes**, in plain words: what place it has (essential, detail), what backs it (possible, confirmed, repeated), and whether it sets a rule (rule, exception). `docs/guides/aquinas-in-plain-words.md` defines each one and says what it loses next to the original.
- **The name is `make-it-core-aquinas`**, one of the names the user suggested: what it does, then the philosopher, as in the rest of the family. There is no alias for the old name.
- Learning about the user stays, in `references/learning.md` and `references/drop-signs.md`, with the same evidence thresholds and the new words. `.agents/aquinas/essence-ledger.md` becomes `.agents/aquinas/learned.md`; no copy of the old file existed on this machine.
- The complete guide keeps the original terms and their sources, because it is where the plain words come from.

## Consequences

- `/grill-me-aquinas` stops working. Anyone who installed it with `npx skills add` keeps the old copy until they install the new name.
- A small question now costs a document. The user asked for one on every use, and what is only said in the conversation is lost with it.
- Older ADRs, the review log, and `docs/research/` keep the old name and terms, as a record of their time.
- That working from cores gives a better result is still a hypothesis: no finished text has been written from one yet.
