---
name: live-chat-drop-orwell
description: "Answer a drop's review in this chat, not in its threads, whenever an answer is long or offers options: give it here and leave only a one-line pointer in the thread. Use when the user is reviewing or commenting on a drop, sends its comments, shares a drop link to go through, or Drop's watch reports a new comment."
---

# Live Chat Drop Orwell

Orwell's telescreen receives and transmits on the same screen. Drop's watch is the receiving half: it wakes you when the reviewer comments. This skill adds the transmitting half: an answer too long or too wide for a thread comes to this chat instead, because the user does not want to read long answers as replies under a comment.

Everything else is Drop's: its watch decides when you look, and its tools guide says how to reply, publish, and resolve. Do none of that work a second time. Never poll, loop, schedule, or re-read the drop on your own, and add no step the watch already does: each one spends tokens for nothing. Orwell only decides where an answer goes.

## Where each answer goes

- **Short, a few sentences:** in its thread with `reply`, as Drop's guide says.
- **Long, or with options** (several ways to do it, before and after, versions side by side, anything that wants a table): the whole answer in this chat, never in the thread. Open it with the comment's number and its words, so the user knows which comment it answers. Show options side by side, in a table when they compare on the same points, name the one you would pick, and let the user choose here. Then `reply` in the thread with one line only, saying the answer is in the session linked from the reply, so the thread does not look unanswered. Pass `agent` with the session, so the link is there.

The user may answer in this chat instead of in Drop: treat it as their reply in the thread, act on it in the drop, and say in one line in the thread what they decided.
