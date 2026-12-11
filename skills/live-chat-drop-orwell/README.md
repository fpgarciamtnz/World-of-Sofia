# Live Chat Drop Orwell

Philosopher idea: Orwell's telescreen in *Nineteen Eighty-Four* receives and transmits on the same screen; Drop's watch is the receiving half, waking the agent when a reviewer comments, and this skill adds the transmitting half, so an answer too long or too wide for a comment thread reaches the chat instead.

Practical use: use it when a person is reviewing a drop on Drop: the user says they are reading or commenting on one, sends its comments, shares its link, or Drop's watch reports a new comment. It reads the drop's threads, answers short questions in their thread, and gives long answers and options in the chat instead, leaving a one-line pointer in the thread.

## What it does

- Watches with Drop's own watch, the URL that `publish` and `reply` return, and stops when Drop says to or when you say so.
- Answers a short question in its thread.
- Answers a long question, or one with options, in the chat and not in the thread: options side by side, in a table where they compare, with the one it would pick, for you to choose here. The thread gets one line pointing to the session.
- Takes your answer in the chat as your reply in the thread, acts on it in the drop, and notes the decision there in one line.

Replies, versions, suggestions, and resolving follow Drop's own tools guide.

## Distribution

This folder is self-contained: copy `live-chat-drop-orwell` anywhere and it keeps its manifest and skill. It needs Drop's MCP server.
