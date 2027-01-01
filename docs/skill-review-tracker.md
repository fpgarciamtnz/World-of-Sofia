# Skill Markdown Review Tracker

The log below records each review of the skill packages, newest last. Earlier history is in [World-of-Sofia-viejo](https://github.com/fpgarciamtnz/World-of-Sofia-viejo).

## Findings to follow up

- `docs/research/` holds the three long research reports, moved out of the skill packages. `hegel-dialectical-reviewer.md` still contains prototype `TODO` comments for parser integration, retrieval, graph analysis, and coverage/ADR collection, which describe future work rather than runtime instructions. Review these reports only when updating the underlying doctrine.
- `docs/evaluations/magallanes-descartes-pairing-example.md` has not been run yet. Run it in a fresh session with both skills installed, and record the result here.

## Review log

| Date | Reviewer | Scope | Result |
|---|---|---|---|
| 2026-11-06 | Claude | All nine skill packages, tooling, and docs | Migrated to Claude Code as the runtime; see `docs/adr/0003-claude-code-runtime.md`. Added `auditar-pec` and removed `check-with-maxi`. |
| 2026-11-17 | Claude | All skill packages, tooling, and docs | Removed the router and all routing sections; merged Wittgenstein into Hegel and UI Attention into Communication Ciceron; added `boil-the-ocean-magallanes`, a destination-first skill that keeps its limits, paired with Descartes. Seven skills remain; see `docs/adr/0004-few-coordinated-skills.md`. |
| 2026-11-17 | Claude | `audit-plan-descartes` | Added a use: right after a drop is created on Drop, read it back and verify it against the rules of the skill that made it, since Drop's skills each set their own. The method is in `references/drop-verification.md`. |
| 2026-12-07 | Claude | `grill-me-aquinas` | 0.4.0: learns the user's preferences from their Drop review comments. Each comment gets a kind and a sign; signs are counted per drop and project in `~/.agents/aquinas/drop-signs.md` and promoted by count, with durable memory only after review. The method is in `references/drop-signs.md`. Not yet run on a full sweep; a read-only count on 2026-12-07 found 72 of the user's comments on 10 of 49 drops. |
| 2026-12-07 | Claude | `grill-me-aquinas` | 0.5.0: a Drop sign is counted once per independent origin, which Implicit Explicit Ortega finds as the belief each comment broke. A root that keeps drawing the same comment is one piece of evidence and is reported as a repair; see `docs/adr/0012-aquinas-asks-ortega-for-origins.md`. |
| 2026-11-19 | Claude | `auditar-pec` | Runs only with `/auditar-pec`. It always loads Aquinas, then Descartes, and its report lists every concept it applied in a "Conceptos revisados" section; see `docs/adr/0005-auditar-pec-explicit-concepts.md`. Not yet run on a real PEC. |
| 2026-11-20 | Claude | `implicit-explicit-ortega` | Added: separates what material says from what it stands on without saying and what it conveys without meaning to, after Ortega's ideas and beliefs. Eight skills remain; see `docs/adr/0006-implicit-explicit-ortega.md`. Not yet tried on a realistic prompt. |
| 2026-11-22 | Claude | `banco-animaciones-aristoteles` | Added: 703 animation prompts classed by Aristotle's categories, with a search script. Nine skills remain; see `docs/adr/0008-banco-animaciones-aristoteles.md`. |
| 2026-11-26 | Claude | `sofia` | Added back as the coordinator, called with `/sofia`: it picks, orders, and hands off between specialists, which keep no routing of their own. Ten skills remain; see `docs/adr/0009-sofia-coordinates.md`. Not yet tried on a realistic multi-skill prompt. |
| 2026-11-26 | Claude | `sofia` | Added phases: make it work, make it efficient, make it look right, in that order, each with its leads, the gaps to look for, and a condition that closes it, in `references/phases.md`. See `docs/adr/0010-sofia-phases.md`. Not yet tried on a realistic prompt. |
| 2026-12-13 | Claude | Tooling, six skills | Added `npm run trace`: tracer bullets read from the Claude Code and Codex session logs, with `tracers` specs for Magallanes, Descartes, auditar-pec, Ortega, Hegel, and Sofia; see `docs/adr/0014-tracer-bullets.md`. First run: 152 skill runs in 35 sessions. |
| 2026-12-14 | Claude | `auditar-pec`, `banco-animaciones-aristoteles`, README | Moved `auditar-pec` to the Kiko-skills repository as a practical tool, with its tests on `node:test`. Removed `banco-animaciones-aristoteles` (ADR 0008). Rewrote the README around the ecosystem and one table of skills. |
| 2026-12-26 | Claude | `make-it-core-aquinas`, `audit-plan-descartes`, `sofia` | Rebuilt `grill-me-aquinas` as `make-it-core-aquinas` 1.0.0: every use leaves a cores document, taken apart into atoms, in plain words defined in `docs/guides/aquinas-in-plain-words.md`. Descartes and Sofia use the same words and read that document; see `docs/adr/0015-aquinas-works-on-cores.md`. Tried in fresh sessions with no Drop access: a shop's home page, four raw ideas, small edits, and resuming from a saved document. The trials changed the description, which first missed raw ideas and drafts that are hard to judge, and added the line in each document that asks for the skill to be loaded before continuing, since a new session built from unconfirmed cores without it. With the final description, raw ideas loaded it in four runs out of four and small tasks in none of two; a draft that "may not say what I mean" went to Ortega once. Not yet tried on Drop or on a real project. |
| 2026-12-29 | Claude | A logic skill, not added | Drafted `check-conclusions-toulmin` and tested it against the model alone and Descartes in five rounds. It ties with Opus 5.6; with Haiku 5.5 it wins one round of the two it needed. It stays a guide; see `docs/adr/0016-logic-stays-a-guide.md` and `docs/evaluations/check-conclusions-toulmin`. |
| 2027-01-01 | Claude | Sofia 1.3.0: the logic guide | The user closed logic as a guide and asked for it inside Sofia. Added `skills/sofia/references/logic.md`, opened on request or for a smaller model that writes; see `docs/adr/0018-logic-guide-in-sofia.md`. |
| 2026-12-29 | Claude | `audit-plan-descartes`, `boil-the-ocean-magallanes`, `sofia`, `implicit-explicit-ortega` | Rebuilt Descartes as 1.0.0 from the core the user stated: follow every piece back to where it comes from, and every request forward to the piece that carries it. The ledger, the labels, the question, and both references are gone; Magallanes, Sofia, and Ortega no longer point at them. A tie with a large model, and 60 of 60 against 53 and 50 with a small one; see `docs/evaluations/descartes-origins/README.md` and `docs/adr/0017-descartes-follows-origins.md`. |

## Next review checklist

- [ ] Re-run the inventory after any skill update.
- [ ] Run `npm run trace -- --since <last review>` and follow up its flashes.
- [ ] Check new or changed relative links.
- [ ] Revisit listed `TODO` items when prototype work begins.
- [ ] Record the date, scope, and result in the review log.
