# Contributing

## Non-Negotiable Rule

Skills must remain isolated. Do not spread a single skill across multiple folders, and do not let one skill depend on private files in another skill's directory or on this repository's `node_modules`. Whoever installs a skill with `npx skills add` gets only a copy of its own folder.

## Creating A New Skill

1. Run `npm run new:skill -- "Skill Title" "Philosopher Name"`. It creates `skills/<slug>` and links it into `~/.claude/skills`, so the skill is live at once.
2. Fill in `skill.meta.json`, `README.md`, `SKILL.md`, and any files under `references/`, following [the authoring guidelines](docs/skill-authoring-guidelines.md). Edit only in this repository.
3. Start the README with `Philosopher idea:` and `Practical use:` before any longer sections.
4. Run `npm run check`.
5. Try it on a realistic prompt.
6. Commit and push to `origin main`. Each Claude Code session pulls and relinks at its start, so nothing else needs installing.

## README Contract

Every skill README must explain the philosopher-derived habit before the practical summary.

- `Philosopher idea:` must be one concise sentence that names the borrowed idea or method. Do not use biography, decorative name-dropping, or vague "inspired by" phrasing unless the actual idea is stated.
- `Practical use:` must say when to use the skill, what evidence or artifacts it inspects, and what output it produces.
- Keep README copy scannable. Use short sections, plain verbs, and bullets only when they improve navigation.
- The root repository README is the GitHub landing page and should stay practical-first for engineers. It may use tables, diagrams, and workflow-oriented copy instead of the per-skill two-part shape.
- The root skill catalog must still describe each listed skill in comparable practical terms so readers can quickly decide what to install or invoke.

## Linking Skills

`npm run link:skills` (alias `install:skills`) makes `~/.claude/skills/<slug>`, or `$CLAUDE_CONFIG_DIR/skills/<slug>` when set, a link to each `skills/<slug>` that has a `SKILL.md`: a directory junction on Windows, a symlink elsewhere. It removes links whose skill is gone, replaces an installed copy that matches the repository, and moves any other folder in the way to `~/.claude/.backups/world-of-sofia/<slug>-<timestamp>`. It never touches other skills.

With `--pull` it first fetches from GitHub, within 10 seconds, and fast-forwards; a pull that cannot fast-forward is reported and skipped. It prints only what needs attention and logs each run to `.git/sofia-sync.log`. A SessionStart hook in `~/.claude/settings.json` runs it with `--pull`, using the path of your clone; [ADR 0007](docs/adr/0007-linked-not-copied.md) records why:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|resume",
        "hooks": [
          {
            "type": "command",
            "command": "node \"C:/Users/you/World-of-Sofia/scripts/link-skills.mjs\" --pull",
            "timeout": 20
          }
        ]
      }
    ]
  }
}
```

## Manifest Contract

Every `skill.meta.json` must define:

- `id`
- `slug`
- `title`
- `philosopher`
- `summary`
- `tags`
- `status`
- `sourceRepo`
- `installCommand`
- `references`
- `version`

Optional `developerTrace` metadata is allowed when the skill has an opt-in response trace contract and passes `npm run validate:skill-traces`.

Optional `tracers` metadata gives `npm run trace` something to check in the session logs: `lands`, phrases (case-insensitive patterns) that the reply or the files it wrote should contain once the skill ran, and `with`, skills it relies on that should run in the same turn, each already named in its `SKILL.md`. Take the phrases from the skill's own Output or Steps. See `docs/adr/0014-tracer-bullets.md`.

## What Validation Enforces

`npm run validate:skills` rejects a skill when:

- its manifest is invalid, or a registered or linked file is missing or out of bounds;
- a file under `references/` is not registered in the manifest;
- the `SKILL.md` name does not match its folder, the description is missing, not on one line, or over 400 characters, or the file is over 500 lines;
- the README does not open with `Philosopher idea:` after an optional title, or does not state `Practical use:`;
- a bundled document uses vocabulary from the previous runtime, or mentions a sibling skill that does not exist or was removed.

## Distribution Boundary

If a skill cannot be copied out of `skills/<slug>/` and still make sense as its own unit, the change is not acceptable.
