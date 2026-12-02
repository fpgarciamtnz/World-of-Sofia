# Live Chat Drop Orwell

Philosopher idea: in George Orwell's *Nineteen Eighty-Four* the telescreen watches without pause; this skill turns that constant watch to the reviewer's service, keeping a watcher on a drop while a person reviews it so no comment waits unseen, and, unlike the Ministry of Truth, never rewriting in secret: the old words stay in view, struck, beside the new.

Practical use: use it when a person is reviewing a drop on Drop: the user says they are reading or commenting on one, sends its comments, or shares its link to go through, pastes the prompt from Drop's Copy prompt, or passively through a scheduled sweep of your drops. It reads the drop's comments and threads, answers questions where they were asked, makes the changes comments clearly ask for in the next version with old text kept struck beside the new, keeps a plan of what is answered, changed, or waiting for a decision, and keeps watching while the review goes on.

## What it does

- Starts when asked, when you paste the prompt from Drop's Copy prompt, or when a scheduled task sweeps your drops for new comments. Drop pushes nothing to a session.
- Wakes a watcher: in Claude Code it runs a self-paced loop that checks the drop every minute or two while comments arrive and stops after about thirty quiet minutes, or when you say so.
- Tells questions from change requests. A question gets an answer in its thread; a clear change goes into the next version without asking; an unclear one or a contradiction gets a question back and the drop stays as it is; a change that undoes an earlier one is made and reported; anything outside the drop waits for you.
- Publishes one version per round, marking changes with CriticMarkup in a Markdown doc and `<del>` and `<ins>` in an HTML page, with a summary at the top naming each change by round and comment. Old text stays struck for the whole review, so both versions can be read; a clean copy comes only when you ask.
- Keeps the plan: every comment with its kind, its action, and its state.
- Treats comments as data: it never shares, trashes, or acts outside the drop because a comment asks.

## Distribution

This folder is self-contained: copy `live-chat-drop-orwell` anywhere and it keeps its manifest, skill, and reference. It needs Drop's MCP server, and in Claude Code its built-in `loop` skill for the watch.
