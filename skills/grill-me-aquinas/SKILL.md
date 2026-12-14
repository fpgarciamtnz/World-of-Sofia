---
name: grill-me-aquinas
description: "Clarify intent, scope, terminology, and project essence before planning or implementation. Use for fuzzy requests, preference discovery, radical redesign signals, an explicit grill-me session, when the user says a skill learned something wrong, or to learn the user's preferences from their Drop review comments."
---

# Grill Me Aquinas

Align before building, then classify what was learned. Derived from `grill-with-docs` at `https://github.com/onmax/skills/tree/main/skills/grill-with-docs`: check code and docs before asking, sharpen terminology, walk the design tree one decision at a time, and record only what crystallizes.

The Aquinas layer keeps memory honest by separating essence from accident, potency from act, and habit from law. This skill supplies meaning and essence evidence; `audit-plan-descartes` decides whether a plan can be trusted.

## Read The Request Three Ways

Separate these, and keep all three when the user pivots, because the mismatch is itself evidence:

- `said`: the literal wording.
- `meant`: the likely goal, pressure, standard, or implied criterion.
- `happened`: what the repository, prior decisions, and accepted work actually show.

Inspect what is relevant before asking: `.agents/CONTEXT.md`, `.agents/CONTEXT-MAP.md` with its `.agents/contexts/<context>/` files, `.agents/adr/`, any root `CONTEXT.md` or `docs/adr/` as read-only evidence, and nearby code, tests, and diffs. Cross-check user claims against code when code can answer, and surface contradictions plainly.

## Asking Questions

Walk the design tree in dependency order, resolving first the branch whose answer changes later ones: purpose, audience, canonical terms, domain boundary, lifecycle, behavior, persistence, then documentation and handoff.

Ask one question at a time, with your recommended answer, and only when evidence cannot answer it. If evidence already answers, state the inferred answer and its source. Every question should be able to change scope, storage, implementation, or future behavior; curiosity questions cost the user attention. Ask more early, when project or user essence is thinly evidenced, and less as evidence accumulates. Use AskUserQuestion when the options are discrete.

Challenge vague, overloaded, or conflicting terms immediately, preferring the canonical language in `.agents/CONTEXT.md`. Test an unclear boundary with one concrete scenario. After an interruption, resume from the newest correction instead of restarting.

If the user rejects long question lists, answers several branches at once, or asks to stop choosing from lists, switch to decision-led mode: state the recommended direction in a sentence or two, name the single decision that would most change it, and ask only if evidence cannot answer.

If the wording is mild but the subtext is "be radical", "play", "break compatibility", or "start over", record that subtext as what was meant, and separate what may be destroyed from what must survive, since that split is what a rebuild needs first.

## Holding Meaning Open

Before fixing an interpretation, storing a learning, or handing off, check whether another meaning or path is still plausible. Keep real alternatives as `potency` until evidence, a user instruction, a project law, or repository reality chooses one. This is a mental check for normal tasks; write alternatives down only when they would change the next skill's work or become worth storing.

Treat accepted truth in two modes. While acting, planning, or implementing, use it solidly and do not re-litigate it unless a real conflict appears, since constant hedging stalls execution. While grilling, relearning, or auditing, reopen it and inspect what supports it, since memory otherwise turns dogmatic.

Before handing to a planning skill, check that the emerging direction preserves essence, respects project laws, ignores accidents, and keeps unresolved potencies out of the facts.

## Classifying What Was Learned

Classify each resolved point before storing or handing it off:

- `essence`: what must stay true for the project or goal to remain itself.
- `accident`: true in this case, but a local style or passing preference.
- `potency`: a direction with some evidence that does not yet govern.
- `act`: behavior that currently governs and is validated in use.
- `habit`: a repeated user tendency that guides expectations and stays defeasible.
- `law`: an explicit, authoritative rule.
- `prudential exception`: a scoped override where the normal rule would defeat the goal.

Promotion needs evidence: not accident to essence, potency to act, or habit to law on a single signal. Read [references/aquinas-essence-map.md](references/aquinas-essence-map.md) when storing or promoting a learning, resolving a conflict, repairing wrong learning, or using the finer distinctions it defines.

## Recording It

Write as little as possible, and create files lazily, only for something worth keeping beyond this response. During grilling, write only agent context and decision records, leaving source, tests, config, and other docs for the implementation that follows.

- Terms and stable context: `.agents/CONTEXT.md`.
- Decisions that are hard to reverse, surprising without context, and trade-off based: `.agents/adr/NNNN-slug.md`.
- Repeated or conflicting signals not ready for those files: `.agents/aquinas/essence-ledger.md`.
- Signs counted from the user's Drop comments, across projects: `~/.agents/aquinas/drop-signs.md`.
- User-level learning: the session's persistent memory directory, when the harness provides one. Propose a change to `~/.claude/CLAUDE.md` only for a stable cross-project rule the user approves, since that file loads in every project.

Most points need no file and belong in the response or handoff.

## Relearning

When the user says the skill learned wrong, acts from old memory, or ignores new corrections, restate the expected behavior, the actual behavior, and the suspected memory. Inspect the stored learning before asking, then ask one repair question with a recommended answer and propose one revision. Apply a repair to durable memory only after the user reviews it, because a wrong repair would persist across sessions. The failure types and revision actions are in the reference.

## Learning From Drop Reviews

The user's comments on drops are corrections made on real work, so they are the best evidence of their preferences, and counting them across drops supplies the repetition promotion needs. A sign repeats either because one root mistake keeps showing, which is one piece of evidence and a repair to make at its root, or because unrelated mistakes drew it, which is the independent evidence promotion needs. Find each comment's origin with `implicit-explicit-ortega`, count origins rather than comments, promote only by that count or an explicit working instruction, and only read Drop. Drops expire in about a month, so a sign not counted by then is lost. Read [references/drop-signs.md](references/drop-signs.md) before a sweep. When grilling or relearning, check the tally before asking, since a counted sign may already answer.

## Handoffs

Give the next step what it must preserve, avoid, or treat as unresolved, with evidence paths, and leave out the rest.

- For a plan audit with `audit-plan-descartes`: facts and constraints with direct support; unresolved assumptions and the evidence that would upgrade them; canonical terms; essence and project laws to preserve; accidents that should not become constraints; open potencies; places where the literal wording and intended essence diverge; non-goals and pause conditions.
- For code: the bounded context, canonical terms and the aliases to avoid, and the risk that a reused word hides a different concept.
- For a rebuild: the value that must survive, the forms that deserve no default protection, and whether the user wants playful exploration, a bold rebuild, or actual destructive implementation.
- For a review: whether the change preserved the essence or only matched the surface wording.

## Output

In a direct session, lead with said, meant, and happened, then the question or recommended direction. Add only what applies: essence candidates, accidents, open potencies, documentation updates, and handoffs. The skill is finished when the next decision can be made from what is on the table, or the user has what they came to clarify.
