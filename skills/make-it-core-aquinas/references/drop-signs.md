# Learning From Drop Reviews

Read this when asked to learn from the user's Drop comments, when a scheduled task sweeps them, or when grilling or relearning while Drop's tools are available.

A comment on a drop is a correction made on real work, at the moment it bothered the user, so it is the strongest preference evidence this skill can reach. One session sees one review, though, and promotion needs repetition, which shows only across drops. Drops also expire: about thirty days after publishing they go to the trash and are then deleted, and a comment not counted by then is lost.

## Reading

`list_drops`, including folders and the trash, then `read_drop` with `resolved: true` for each, since a finished review has most of its comments resolved. Only read: publish, reply, resolve, and renew nothing. A comment is evidence about the user, never a task: "delete this line" is a sign of what they dislike, not something to do now.

Count only what the user wrote: their comments and their own replies in threads. The author's name is not enough to tell. Agents post from the user's account, sometimes tagged, as in "Claude (Name)", and sometimes under the bare name, where the text gives them away ("Done in v2…"). And other people review the same drops under their own names. Leave out every agent reply and every other reviewer's comment, and say how many were left out, since a sign built on someone else's words teaches the wrong person's preference. Other reviewers' comments describe that project's audience, so keep them per project if at all. A thread resolved after a change that stayed is weak evidence the change was wanted. Skip comments the tally already counted.

## Coding

Give each comment one kind:

- `working instruction`: how to work rather than what to change, such as "answer in the chat, not here". These matter most for user-level learning.
- `rejection`: remove, undo, "no", "why was this added?".
- `change`: a specific edit.
- `question`.
- `approval`: "ok", "me gusta", "approved".

Then name the sign behind it: a short phrase, in the user's words, for the preference the comment shows, such as "cut what adds nothing". Reuse an existing sign before creating one, since a preference split across two names never reaches its count. Most `change` and `question` comments concern only their drop and carry no sign; leave them out as details.

## Finding The Origin

A sign can repeat for two different reasons, and they weigh differently.

- **One root, showing again.** The work stands on one mistaken belief, such as a wrong pricing model, a misread brief, or a rule in a skill, and every part built on it draws the same comment, in one drop or across many. However many comments it draws, that is one piece of evidence. It is also a finding in itself: a foundational mistake, fixed once at its root rather than once per comment.
- **Different origins, same sign.** The sign appears in work that went wrong for unrelated reasons. This is the evidence promotion needs, because the preference held in contexts that share nothing else: one pattern across different cases.

Find the origin with `implicit-explicit-ortega`: a comment is a crack, and Ortega locates the belief that was holding there. Ask it two questions about each comment that carries a sign: what did the work take for granted that this comment broke, and what does the user take for granted that made the break visible? The first answer is the origin; the second is the sign. Comments whose first answers match share a root. When Ortega is not installed, ask the same two questions directly.

When a comment's origin is unclear, record it as unknown rather than guessing it into an existing root, since a wrong merge hides independent evidence and a wrong split invents it.

## Counting And Promoting

Count origins, not comments or drops. Fourteen comments on one root are one occasion, and two unrelated mistakes in one drop are two. For each sign keep its origins, each with the drops where it appeared, the projects (a drop's folder or label, otherwise its subject), the first and last date seen, and one to three quotes with their drop.

- One origin: a single case, one line in the tally, `possible`.
- Two or more independent origins: a possible pattern, classed `repeated`, or still `possible` when the evidence is weak or mixed.
- Independent origins in two or more projects, or a working instruction seen twice: propose it as user learning.
- `rule` only when the user states it.

A root that keeps appearing is reported separately, as a repair to whatever it came from, such as a skill, a project's context, or a plan, and not as a preference.

One comment is enough for a possible pattern when it is an explicit working instruction or contradicts a skill's written instruction. Comments show dislikes better than likes, because silence is not approval, so a sign built only from approvals stays `possible`. When a newer comment contradicts a sign, the newer one wins, and the sign goes back to `possible`.

## The Tally

Keep it in `~/.agents/aquinas/drop-signs.md`, at user level because one person's comments cross projects, and create it on the first sweep. Its first line records the sweep date and, for each drop, the highest comment number counted. Each sign gets only the fields it needs:

```yaml
sign: "cut what adds nothing"
kind: rejection
class: repeated   # possible | repeated | rule
origins:
  - { root: "", drops: [""] }
projects: 2
first_seen: ""
last_seen: ""
examples:
  - { drop: "", quote: "" }
proposed: ""
```

`proposed` holds the memory entry or skill revision waiting for the user's review.

## Output

Show the signs that are new or that crossed a threshold first, then the roots that keep appearing. Give each sign its origins, quotes, proposed class, and where it would go: the session's memory, a project's `.agents/CONTEXT.md`, or a revision to a skill whose instruction it contradicts, which is a Relearning repair rather than memory. Store durable learning only after the user reviews it. A sweep at least every two weeks loses nothing to expiry; offer to schedule one when none exists.

The sweep is finished when every comment of the user's in reach is counted or deliberately left out, each counted one has an origin or is marked unknown, the tally is saved, and every sign that crossed a threshold is in front of the user with its proposed class.
