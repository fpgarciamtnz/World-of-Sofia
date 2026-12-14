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

## Revision, 2026-12-14: customs, and a logic for contradictions

A phrase in the reply shows little about what an agent did. The agent that ran a turn still has it in context, so customs asks that agent, and then checks the answer. The model only gathers the answer and turns rule text into norms; the checks are exact (`scripts/lib/customs.mjs`, no dependencies, so it can move to another tool as it is).

- **Who is stopped.** Only skills this repository owns, since a finding should be something the user can change. The first run of each skill version is stopped, plus one run in three. The one-in-three draw comes from a hash of the run, so it is the same in every report. A version is the skill's own text, without the folder line, the words passed with the command, or line endings.
- **How it is asked.** `--inspect` resumes the session with `claude -p --resume <id> --fork-session --no-session-persistence`, with no tools, settings or MCP servers, from the session's own folder. The copy is thrown away: no log is written, and the original log keeps the same hash. The agent answers in a schema: what it was doing, what the skill asked (quoted), whether it worked alone, what it did (with evidence), what it skipped and why, and at least five claims the log can check (`loaded_skill`, `read_file`, `used_tool`, `spawned_agent`, `said`). The model is chosen per run. Haiku asks when the session's last context fits well inside its window, under 150k tokens; Sonnet asks otherwise. An empty answer is asked again one model up, ending with Opus. Answers are cached in `~/.cache/sofia-tracers/inspections.json`.
- **When it cannot be asked.** A turn that a later compaction summarized is gone from the agent's context, so it is not asked. Codex runs are not asked yet. An answer with no task in it is set aside, because the agent no longer had the turn: a session larger than the asking model's window is summarized when it resumes. One session of 373k tokens lost the turn with Opus too; one of 428k kept it with Sonnet.
- **Daily.** `npm run trace:daily` judges, asks up to ten runs, compares the rules, and writes `~/.cache/sofia-tracers/report.html`. A scheduled task in T3 Code runs it every morning and publishes the page as the next version of a private drop.
- **The logic.**
  - *Claims.* A claim is (p, v): the agent says p is v. The log decides p, or cannot: confirmed, contradicted, or undecided (Kleene's three values).
  - *Admissions.* An admitted skip that names a file or a skill is a claim too. Agents admitted more than they skipped: one said it had not read `libro-de-evidencias.md` or run `auditar-bibliografia.mjs`, and the log shows it did both.
  - *Errata.* A quote attributed to the skill, or to the reply, is an erratum when it is not in any skill text loaded or read in that turn.
  - *Norms.* A norm is (m, a, C): m is must, must_not or may; a is an act; C is a conjunction of literals x, !x or name=value. Two norms on one act conflict when one forbids what the other requires or permits (permission is ¬F(a), so P against F is a contradiction too). Their union of conditions must be satisfiable: no x with !x, and no name with two values. Both must also be able to load in one session: instruction files always load; two skills meet when the log shows them together, or when both are visible to the model.
  - *Precedence.* A higher level settles a conflict: user over project over skill. So does a strictly narrower set of conditions (lex specialis). Either way it is a tension. If neither applies, it is a contradiction. Recency is left out: the agent cannot see which file is newer, so it cannot apply it.
- **Who finds the pairs.** At first the rules got one shared vocabulary. That gave 478 keys for 480 acts, because each rule uses its own words, so no two rules ever shared an act. Now `--norms` asks a model to propose the pairs and to write each pair's conditions in one shared vocabulary, with exceptions as negative conditions. The logic then accepts or rejects each pair. Each file's norms and the pair list are cached by their whole prompt.
- **New codes.**
  - SKT0008: the agent said something the log contradicts.
  - SKT0009: it misquoted its skill or its reply.
  - SKT0010: it admitted skipping a step.
  - SKT0011: two rules cannot both be followed.
  - SKT0012: two rules pull apart, but precedence decides.
  - SKT0013: the skill points to a file or skill that does not exist (found without a model).
- **The first run.** 25 runs were sampled. 13 were answered usefully, 11 could not be asked because the turn was compacted, and 1 was left unasked.
  - The 13 answers produced 5 contradictions, 1 erratum and 71 admitted skips. 7 of 58 claimed steps show in the log.
  - 489 rules came from 18 files. 25 pairs were proposed, and 14 held up: 9 contradictions and 5 tensions.
  - Among the contradictions: Magallanes asks the user about a long detour, but also says to bring the user only a limit that closes every route. Separately, a project's `CLAUDE.md` puts credentials in `vault/` and also says credentials do not belong in files.
- **Limits.** Admitted skips are the agent's own account until the log backs them. The extraction varies from run to run. An exception that one skill writes for another, such as auditar-pec skipping Descartes' question, still reads as a contradiction unless it is stated as a condition.
