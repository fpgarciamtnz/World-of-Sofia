# Learning About The User

Read this when storing or promoting a lesson, settling two that conflict, or repairing one that was learned wrong.

A lesson is an atom about the user, or about how a project works, instead of about the material. It answers the same three questions, read this way:

| Answer | For a lesson, it means | Example |
| --- | --- | --- |
| Essential | What must stay true for the project or goal to remain itself | People can buy in this shop |
| Detail | True in this case, and only a local style | The "Buy" button is blue |
| Possible | A direction with some evidence, which does not guide yet | They cut one text, so they might like short texts |
| Confirmed | It already guides, and was seen to work | The shop delivers only in Spain |
| Repeated | They ask for it in jobs that share nothing else. It guides expectations, and one new correction can undo it | Short texts, in three unrelated jobs |
| Rule | They said it, and it must be followed | "Never store card numbers" |
| Exception | The one case where the rule would defeat its purpose | Today's fix goes live without the usual day of tests |

A **pattern** (*patrón*) is the same thing showing up in cases that look different: "cut this paragraph", "too many buttons", and "this page repeats the other one". Name it to keep the cases together, even before it can be defined.

## How A Lesson Grows

`one case -> possible pattern -> reviewed in this project -> holds across projects`

- **One case**: a single correction, fact, or accepted or rejected result. It is evidence, and guides nothing yet.
- **Possible pattern**: similar cases joined into one, or a single case strong enough to prevent a future mistake.
- **Reviewed in this project**: repeated, and confirmed by the user or by what the project shows.
- **Holds across projects**: similar reviewed lessons in several projects. It stays repeated, not a rule, unless the user makes it one.

Skip a step only when the user states a rule, and still record where it applies. A project's lesson governs that project. A lesson about the user guides expectations everywhere, and gives way to what they say now, to the project's rules, and to what the repository shows.

## What To Keep

Keep a case when it is an explicit correction, conflicts with memory, repeats a pattern, explains why something was accepted or rejected, or supports a promotion. Leave out what is isolated, merely local style, or a copy of an existing example. One to three examples per pattern are enough.

Strong evidence: an explicit correction, the same alternative rejected several times, approval across projects, a term defined in `.agents/CONTEXT.md`, a decision record, or tests and code that prove current behavior.

Weak evidence: a one-off preference about tone, a style in one piece, names that look alike while the behavior differs, or a conclusion that has never survived a correction.

## Where It Goes

- One project: `.agents/aquinas/learned.md`, created only when there is something to keep.
- The user, across projects: the session's persistent memory, when the harness provides one. Propose a change to `~/.claude/CLAUDE.md` only for a stable rule the user approves, since that file loads in every project.
- Signs from Drop comments: the tally described in `references/drop-signs.md`.

Give each entry only the fields it needs:

```yaml
lesson: ""
scope: case | project | user
class: possible | repeated | essential | rule
evidence:
  - { said: "", after: "", happened: "", source: "", date: "" }
applies_when: ""
promote_when: ""
discard_when: ""
last_seen: ""
```

A possible lesson says "this might be true under these conditions", never "this will happen". Write what would confirm it. When newer evidence puts an old lesson in doubt, it goes back to possible.

## When Two Lessons Conflict

Give each its own scope instead of blending them into a vague one. Settle it in this order:

1. The user's explicit correction beats a pattern you inferred.
2. What the repository shows now beats old memory.
3. A rule beats something repeated, unless the user is changing the rule.
4. What is essential beats a detail.
5. When each is true under different conditions, keep both with their conditions.
6. A weak or old claim goes back to possible.
7. When the conflict changes the next action and the evidence cannot settle it, ask one question.

When the conflict is worth keeping, record both sides with their evidence, how it was settled, and what to do next time.

## Repairing A Wrong Lesson

When the user says the skill learned something wrong, acts on an old memory, or ignores a newer correction, read the stored lesson first. Then say what they expected, what happened, and which lesson seems to have caused it.

Name the failure: wrong from the start, out of date, too broad, from another project, older than a newer correction, a detail taken as essential, something possible used as a fact, an unresolved conflict, or a lesson that was missing.

Ask one question, with your recommended answer, and propose one repair: replace it, narrow where it applies, send it back to possible, mark it as a detail, keep both with their conditions, discard it, or wait for more evidence. Change durable memory only after the user reviews it, because a wrong repair would follow them into every session. Record the repair as a case.
