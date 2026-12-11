# ADR 0013: Orwell Leaves The Watch To Drop And Answers In The Chat

## Status

Accepted, 2026-12-11. Supersedes most of [ADR 0011](0011-live-chat-drop-orwell.md).

## Context

Drop now has its own watch. `publish` and `reply` return a `watch` field with a URL that answers when the owner comments, approves, or decides, and a `how` that tells the agent to poll it from a detached process that wakes the session, then end its turn. The watch prompt mints a URL for other drops or a folder. Drop's tools guide already says how to answer: `reply` for a question that needs words, a new version with a changelog for a change, `accept_suggestion` for a suggestion that is right as written, and resolve without a reply once a comment is done.

Compared with that, Orwell 0.3 repeated most of it with a weaker watch: a `loop` that re-read the drop every one to ten minutes, spent a turn on each quiet check, and stopped after thirty quiet minutes. Its change marks went against Drop's rule that what changed goes in the changelog, not the content. The user compared the two and asked that Orwell add one thing only: answering in this chat, for answers that are long or offer options, because they do not like reading long answers as replies under a comment.

## Decision

- Orwell does nothing Drop's watch does, and does not restate it: it never polls, loops, schedules, or re-reads the drop on its own. The user's first concern is tokens, and a second watcher, or a step the watch already does, spends them for nothing. (Amended the same day: 0.4.0 still told the agent to start the watch and re-read the drop after each wake-up, repeating the watch prompt.)
- A short answer goes in its thread. A long answer, or one with options, goes in the chat and not in the thread, opening with the comment's number and words; options sit side by side, in a table where they compare, with the one Orwell would pick, and the user chooses in the chat. The thread gets one line pointing to the session that `reply` links when `agent` carries it, so it does not look unanswered.
- An answer the user gives in the chat counts as their reply in the thread; Orwell acts on it in the drop and notes the decision there in one line.
- Removed: the `loop` watcher and its pacing, the scheduled sweep, the triage of comments into kinds, the plan, the change marks and `references/change-marks.md`, and the limits section. Drop's guide covers what each did, or the user no longer wants it.
- Sofia's family table and the root README describe the new job.

## Consequences

- Without Drop's watch, as in a harness that cannot wake its session, nothing re-checks the drop; the user starts each pass by sending its comments or its link.
- A reviewer who wants old and new text side by side in the drop now asks for it, as Drop's guide allows.
- The copy on the user's Drop skill hub is behind until it is republished from this repository.
