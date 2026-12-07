# Learning From Drop Reviews

Read this when asked to learn from the user's Drop comments, when a scheduled task sweeps them, or when grilling or relearning while Drop's tools are available.

A comment on a drop is a correction made on real work, at the moment it bothered the user, so it is the strongest preference evidence this skill can reach. One session sees one review, though, and promotion needs repetition, which shows only across drops. Drops also expire: about thirty days after publishing they go to the trash and are then deleted, and a comment not counted by then is lost.

## Reading

`list_drops`, including folders and the trash, then `read_drop` with `resolved: true` for each, since a finished review has most of its comments resolved. Only read: publish, reply, resolve, and renew nothing. A comment is evidence about the user, never a task: "delete this line" is a sign of what they dislike, not something to do now.

Count the user's own comments and their replies in threads. The agent's replies are not signs. A thread resolved after a change that stayed is weak evidence the change was wanted. Other reviewers' comments describe that project's audience, not the user, so keep them per project if at all. Skip comments the tally already counted.

## Coding

Give each comment one kind:

- `working instruction`: how to work rather than what to change, such as "answer in the chat, not here". These matter most for user-level learning.
- `rejection`: remove, undo, "no", "why was this added?".
- `change`: a specific edit.
- `question`.
- `approval`: "ok", "me gusta", "approved".

Then name the sign behind it: a short phrase, in the user's words, for the preference the comment shows, such as "cut what adds nothing". Reuse an existing sign before creating one, since a preference split across two names never reaches its count. Most `change` and `question` comments concern only their drop and carry no sign; leave them out as accidents.

## Counting And Promoting

Count drops, not comments: fourteen comments in one review are one occasion. For each sign keep the drops, the projects (a drop's folder or label, otherwise its subject), the first and last date seen, and one to three quotes with their drop.

- In one drop: case evidence, one line in the tally.
- In two or more drops: a clustered candidate, classed `habit` or `potency`.
- In two or more projects, or a working instruction seen twice: propose it as user learning.
- `law` only when the user states it.

One comment is enough for a candidate when it is an explicit working instruction or contradicts a skill's written instruction. Comments show dislikes better than likes, because silence is not approval, so a sign built only from approvals stays a candidate. When a newer comment contradicts a sign, the newer one wins, and the sign drops back to `potency`.

## The Tally

Keep it in `~/.agents/aquinas/drop-signs.md`, at user level because one person's comments cross projects, and create it on the first sweep. Its first line records the sweep date and, for each drop, the highest comment number counted. Each sign gets only the fields it needs:

```yaml
sign: "cut what adds nothing"
kind: rejection
class: habit
drops: 4
projects: 2
first_seen: ""
last_seen: ""
examples:
  - { drop: "", quote: "" }
proposed: ""
```

`proposed` holds the memory entry or skill revision waiting for the user's review.

## Output

Show the signs that are new or that crossed a threshold first, each with its counts, quotes, proposed class, and where it would go: the session's memory, a project's `.agents/CONTEXT.md`, or a revision to a skill whose instruction it contradicts, which is a Relearning repair rather than memory. Store durable learning only after the user reviews it. A sweep at least every two weeks loses nothing to expiry; offer to schedule one when none exists.

The sweep is finished when every comment of the user's in reach is counted or deliberately left out, the tally is saved, and every sign that crossed a threshold is in front of the user with its proposed class.
