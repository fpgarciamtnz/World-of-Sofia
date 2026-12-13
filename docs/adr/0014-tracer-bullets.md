# ADR 0014: Tracer Bullets Read The Session Logs

## Status

Accepted, 2026-12-13.

## Context

Nothing showed whether a skill did its job once it ran. `npm run check` validates the text of a skill, the review tracker is written by hand and most of its entries read "not yet tried on a realistic prompt", and Hegel's opt-in trace prints only when asked and is never kept. The user wanted a few tracer bullets, flashes that show where the skills are shooting, not a full trace, and for every skill, not only this family's.

Three homes were weighed. A self-report line in each skill costs tokens on every run, can only be added to skills we write, and asks the model to grade itself. Sofia comparing expected and actual outcomes would see only the runs Sofia coordinates, two so far, and would give the coordinator a second job. A new skill holding each skill's goal would also cost tokens on load, and would grow the family.

Claude Code and Codex already log every session on disk: the prompt, each skill loaded, the reply, and what the turn wrote to files. Duplicating that inside a skill is what [the platform-first rule](0013-orwell-answers-in-chat.md) forbids.

## Decision

- `npm run trace` (`scripts/trace-skills.mjs`) reads the local Claude Code and Codex session logs and fires a few checks at every turn where a skill ran. It only reads, and prints to the terminal; transcripts never enter the repository.
- Every skill gets two flashes with no setup: `fired` (when, and whether by slash command, by the model, or by Codex reading its `SKILL.md`), and `kicked back` (a steer during the run, or the next prompt, opens like a correction). A name that is not on disk is marked, which catches renamed skills still being called.
- A skill that wants more adds `tracers` to its own `skill.meta.json`, which the model never loads: `lands`, phrases that its reply or the files it wrote must contain, and `with`, skills it relies on that must run in the same turn. `npm run validate:skill-traces` checks that each phrase compiles and that each `with` skill is one its `SKILL.md` already names, so a tracer adds no routing. A skill from elsewhere gets the same through `~/.agents/tracers.json`, keyed by slug.
- The phrases come from each skill's own Output or Steps, in English and Spanish, since the user works in both.

## Consequences

- A flash is a lead to follow, not a verdict: a phrase can appear without the work behind it, and a correction can be about something else. The report names the session file, so a miss is checked by reading that turn.
- Six skills started with specs. The first run found an auditar-pec report that named «Conceptos revisados» as "Concepts checked", Magallanes runs without a budget and one without Descartes, and Ortega loaded on prompts that were not about anything implicit.
- Judging whether a reply met a skill's "done when" needs a model; that layer can be added later on a sample of flashes, outside any skill's run.

## Revision, 2026-12-13: the second computer

The first run on the Windows computer showed four ways the tracer misjudged runs. The tracer now:

- **Handles Windows paths.** It read skill folder names by splitting on `/`, so on Windows every skill looked as if it was not on disk and no spec applied.
- **Holds a run only to what its own version of the skill asked.** Each log keeps the skill text exactly as it loaded. A check that text never asked for is set aside as `unasked`, not counted as a miss. This set aside 8 auditar-pec runs from before «Conceptos revisados» and its partners were added.
- **Leaves out an agent's tests.** Sessions started inside an agent's temporary scratch folder are tests, such as trigger probes, not the user's work. There were 30 such runs, including every Hegel and Ciceron run on that computer.
- **Skips a turn that left no reply.** There is nothing for the words to land in.

It also lists the skills installed in `~/.claude`, `~/.codex` and `~/.agents` that never ran. Skills that `skillOverrides` hides from the model are kept apart, because their silence is a setting, not a trigger that misses.

## Revision, 2026-12-13: a judge, a doctor and a page

Telling a real miss from the tracer's own mistake took opening each run by hand. Now a model does that reading, and the result is a report anyone can scan.

- **`--judge`** sends each flagged run to `claude -p` with no tools, no settings, no MCP servers and no saved session, started from a scratch folder. The model gets the skill text as loaded, the prompt, the reply and the user's next words, and answers with one of five verdicts: `real`, `other-words`, `wrong-skill`, `unfinished` or `correction-elsewhere`. It adds a reason and a fix. Verdicts are cached in `~/.cache/sofia-tracers/verdicts.json`, so a run is judged once; Sonnet judged the first ten runs in about a minute. The counts use the verdicts: words said another way count as landed, and an unfinished turn is not checked.
- **The doctor** (`scripts/lib/trace-doctor.mjs`) reports findings the way Vite Doctor does: a code, why it matters, the fix and the runs behind it. The codes are SKT0001 never loads, SKT0002 hidden and unused, SKT0003 the reply misses what the skill asks, SKT0004 ran without its partner, SKT0005 corrected right after, SKT0006 loads on prompts it is not for, and SKT0007 the tracer spec is too narrow. A miss nobody has judged counts as the skill's and says so. Vite Doctor itself is not used: its rules read JavaScript and Vue inside one project, and this evidence is session logs outside any project.
- **`--html <file>`** writes one self-contained page: headline numbers, the findings, runs per skill and per week, the specs, and the installed skills that never ran.
- Fixes are proposals. A skill changes only through this repository, after the change is checked.
