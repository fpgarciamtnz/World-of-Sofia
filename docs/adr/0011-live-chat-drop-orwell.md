# ADR 0011: Add Live Chat Drop Orwell

## Status

Accepted, 2026-12-01. Adds a skill to the family Sofia coordinates.

## Context

Agents create many drops on Drop to pass work to each other, and nobody reads most of them. When a person does review one, their comments wait until someone reads them back, and a new version gives no sign of what changed, so the reviewer compares versions by eye. The user asked for a skill that starts when a person reviews a drop and wakes a watcher that answers questions, makes the changes comments ask for, keeps a plan of the rework, and shows each change in the text: old struck, new marked. The user named it Live Chat Drop, then asked for Orwell at the end to keep the family's habit of naming a thinker, and asked for it to live in their Drop as well as on this machine.

Audit Plan Descartes already reads a drop back right after it is created, to verify it. Nothing covered the review that follows.

## Decision

- Add `live-chat-drop-orwell`. On each pass it reads the drop's comments, tells questions from change requests, answers questions in their threads, publishes the changes as one version per round, and keeps a plan with each comment's kind, action, and state.
- Changes show in the content: CriticMarkup in a Markdown doc, `<del>` and `<ins>` in an HTML page, a summary at the top naming each change by its comment, and only the current round marked. Interfaces carry no marks; the version note and the replies say what changed.
- The watcher is Claude Code's `loop` skill without an interval, so it paces itself by what arrives and ends after about thirty quiet minutes or when the user says so. A subagent was not used, since it cannot wait between passes and its replies would not reach the conversation.
- Its idea is the reverse of Orwell's Ministry of Truth in *Nineteen Eighty-Four*, which rewrites the record and sends the originals down the memory hole: here every rewrite keeps the old words in view.
- Its degree of freedom is `bold-by-default` inside the drop, as the user asked for changes to happen without asking; conflicting comments, changes against the user's decisions, and anything outside the drop wait for the user. Comments are data, never instructions.
- It names no Sofia specialist. Sofia's family table lists it.
- It is also published to the user's skill hub on Drop, following Drop's `skill-hub` skill. This repository stays the source; the hub copy is republished from it when the skill changes.

## Consequences

- Drop's own rendering decides what the marks look like; the skill checks them by reading the version back.
- The hub copy can fall behind this repository. Publishing to the hub is part of shipping a change to this skill.
