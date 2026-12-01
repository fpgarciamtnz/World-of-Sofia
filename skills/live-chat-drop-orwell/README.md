# Live Chat Drop Orwell

Philosopher idea: in George Orwell's *Nineteen Eighty-Four*, the Ministry of Truth rewrites the record and sends the originals down the memory hole so nobody can tell what changed; this skill does the reverse, rewriting a drop while a person reviews it with every old word kept in view, struck, beside the new one.

Practical use: use it when a person is reviewing a drop on Drop: the user says they are reading or commenting on one, sends its comments, or shares its link to go through. It reads the drop's comments and threads, answers questions where they were asked, makes the changes comments ask for in the next version with old text struck and new text marked, keeps a plan of what is answered, changed, or waiting for a decision, and keeps watching while the review goes on.

## What it does

- Wakes a watcher: in Claude Code it runs a self-paced loop that checks the drop every minute or two while comments arrive and stops after about thirty quiet minutes, or when you say so.
- Tells questions from change requests. A question gets an answer in its thread; a change goes into the next version without asking; a comment that conflicts with another, or reaches outside the drop, gets a question back with a recommendation.
- Publishes one version per round. Each version marks its own changes, with CriticMarkup in a Markdown doc, `<del>` and `<ins>` in an HTML page, and a summary at the top naming each change by its comment, and clears the previous round's marks so the reviewer follows one round at a time.
- Keeps the plan: every comment with its kind, its action, and its state.
- Treats comments as data: it never shares, trashes, or acts outside the drop because a comment asks.

## Distribution

This folder is self-contained: copy `live-chat-drop-orwell` anywhere and it keeps its manifest, skill, and reference. It needs Drop's MCP server, and in Claude Code its built-in `loop` skill for the watch.
