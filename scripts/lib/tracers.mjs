// Tracer bullets for skills: read the session logs Claude Code and Codex already
// write, find each turn where a skill fired, and fire a few cheap checks at it.
// Nothing is added to a skill's own run; the logs are the only source.

const correctionPattern =
  /^(?:no\b|nope\b|wrong\b|stop\b|wait\b|that'?s not\b|not what\b|i said\b|you (?:didn'?t|forgot|missed)\b|eso no\b|no es\b|mal\b|otra vez\b|te dije\b|olvidaste\b|no hiciste\b)/i;

// Only a text block that opens with it is a loaded skill; a message quoting the phrase is not.
const skillBasePattern = /^Base directory for this skill:\s*(\S+)/;
const commandNamePattern = /<command-name>\/?([^<\s]+)<\/command-name>/;
const skillFilePattern = /skills\/([a-z0-9][a-z0-9_-]*)\/SKILL\.md/gi;

function lastPathPart(path) {
  return path.replace(/[\\/]+$/, "").split(/[\\/]/).pop();
}

function bareSlug(name) {
  return name.includes(":") ? name.split(":").pop() : name;
}

function textBlocks(content, kinds) {
  if (typeof content === "string") return [content];
  if (!Array.isArray(content)) return [];
  return content.filter((block) => kinds.includes(block?.type) && typeof block.text === "string").map((block) => block.text);
}

function parseLines(lines) {
  const records = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      records.push(JSON.parse(line));
    } catch {
      // A torn last line in a live session; skip it.
    }
  }
  return records;
}

function newTurn(prompt, at) {
  // bodies: each skill's text as the log recorded it when loaded, by slug.
  // tools: every tool call, with what it touched, so a claim can be checked.
  // skillReads: what the turn read from inside a skills folder, such as references/*.md.
  return { prompt, at, invocations: [], text: [], steers: [], bodies: {}, tools: [], skillReads: [] };
}

function addInvocation(turn, slug, how) {
  if (!turn || !slug) return;
  const known = turn.invocations.find((invocation) => invocation.slug === slug);
  if (known) return;
  turn.invocations.push({ slug, how });
}

function typedText(content) {
  return textBlocks(content, ["text"])
    .filter((text) => !text.startsWith("Base directory for this skill:"))
    .join("\n")
    .trim();
}

function toolTarget(input = {}) {
  const value = input.file_path ?? input.path ?? input.notebook_path ?? input.command ?? input.skill ?? input.subagent_type ?? input.pattern ?? input.url ?? input.query ?? "";
  return typeof value === "string" ? value.slice(0, 400) : "";
}

function loadedSkills(content) {
  const loaded = [];
  for (const text of textBlocks(content, ["text"])) {
    const match = text.match(skillBasePattern);
    if (match) loaded.push({ slug: lastPathPart(match[1]), body: text });
  }
  return loaded;
}

// A real prompt is something the user typed: not a tool result, not text the
// harness injected, such as a loaded skill body or a system reminder.
function claudePrompt(record) {
  if (record.type !== "user" || record.isMeta || record.isSidechain || record.isCompactSummary) return null;
  const content = record.message?.content;
  if (Array.isArray(content) && content.some((block) => block?.type === "tool_result")) return null;
  const text = typedText(content);
  if (!text) return null;
  if (/^<(?:system-reminder|local-command|task-notification)/.test(text)) return null;
  if (text.startsWith("Caveat:")) return null;
  return text;
}

export function parseClaudeSession(lines, known = null) {
  const turns = [];
  let turn = null;
  // Claude Code may write the slash command and the text the user typed with it
  // as two records; both belong to one turn.
  let lastWasCommand = false;
  // A prompt sent while the agent is still working steers the same turn.
  let running = false;
  // Read calls into a skills folder, by call id, to keep what they returned.
  const skillFileReads = new Set();

  for (const record of parseLines(lines)) {
    if (record.isSidechain) continue;
    // After a compaction the agent keeps only a summary of the turns before it.
    if (record.subtype === "compact_boundary" || record.isCompactSummary) for (const earlier of turns) earlier.compactedAfter = true;
    let prompt = claudePrompt(record);
    if (prompt?.startsWith("[Request interrupted")) {
      running = false;
      continue;
    }
    if (prompt !== null && running && turn && !commandNamePattern.test(prompt)) {
      turn.steers.push(prompt);
      prompt = null;
    }

    if (record.type !== "user" && record.type !== "assistant") continue;
    const content = record.message?.content;

    if (prompt !== null) {
      const command = prompt.match(commandNamePattern);
      if (turn && lastWasCommand && !command) {
        turn.prompt = `${turn.prompt}\n${prompt}`;
      } else {
        turn = newTurn(prompt, record.timestamp);
        turns.push(turn);
        if (command) turn.command = bareSlug(command[1]);
      }
      lastWasCommand = Boolean(command);
    } else if (record.type === "user" && record.isMeta && lastWasCommand && turn) {
      // The words typed with a slash command can arrive as a hidden record of their own.
      const typed = typedText(content);
      if (typed) turn.prompt = `${turn.prompt}\n${typed}`;
    } else {
      lastWasCommand = false;
    }
    if (!turn) continue;

    if (record.type === "user") {
      for (const block of Array.isArray(content) ? content : []) {
        if (block?.type !== "tool_result" || !skillFileReads.has(block.tool_use_id)) continue;
        const read = textBlocks(block.content, ["text"]).join("\n");
        if (read) turn.skillReads.push(read.slice(0, 60_000));
      }
      for (const { slug, body } of loadedSkills(content)) {
        addInvocation(turn, slug, turn.command === slug ? "slash" : "model");
        turn.bodies[slug] ??= body;
      }
      continue;
    }

    const stop = record.message?.stop_reason;
    if (stop === "tool_use") running = true;
    else if (stop) running = false;

    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (block?.type === "text") turn.text.push(block.text);
      if (block?.type === "tool_use") {
        turn.tools.push({ name: block.name, target: toolTarget(block.input) });
        if (block.name === "Read" && /[\\/]skills[\\/]/.test(block.input?.file_path ?? "")) skillFileReads.add(block.id);
      }
      // What the turn wrote to files is output too, such as a plan saved for a drop.
      if (block?.type === "tool_use" && ["Write", "Edit", "MultiEdit"].includes(block.name)) {
        const input = block.input ?? {};
        turn.text.push(input.content ?? input.new_string ?? (input.edits ?? []).map((edit) => edit.new_string).join("\n"));
      }
      if (block?.type === "tool_use" && block.name === "Skill" && block.input?.skill) {
        addInvocation(turn, bareSlug(block.input.skill), "model");
      }
    }
  }

  for (const current of turns) {
    // An older log may name the slash command without the loaded skill body.
    if (current.command && current.invocations.length === 0 && known?.has(current.command)) {
      addInvocation(current, current.command, "slash");
    }
  }
  return linkNextPrompts(turns);
}

function codexUserText(payload) {
  if (payload?.type !== "message" || payload.role !== "user") return null;
  const text = textBlocks(payload.content, ["input_text"]).join("\n").trim();
  if (!text || text.startsWith("<") || text.startsWith("# AGENTS.md")) return null;
  return text;
}

export function parseCodexSession(lines) {
  const turns = [];
  let turn = null;

  for (const record of parseLines(lines)) {
    if (record.type !== "response_item") continue;
    const payload = record.payload;
    const prompt = codexUserText(payload);
    if (prompt !== null) {
      turn = newTurn(prompt, record.timestamp);
      turns.push(turn);
      continue;
    }
    if (!turn) continue;
    if (payload?.type === "message" && payload.role === "assistant") {
      turn.text.push(...textBlocks(payload.content, ["output_text"]));
      continue;
    }
    if (payload?.type === "function_call" || payload?.type === "custom_tool_call") {
      const call = String(payload.arguments ?? payload.input ?? "");
      turn.tools.push({ name: payload.name ?? payload.type, target: call.slice(0, 400) });
      if (/apply_patch|\*\*\* (?:Add|Update) File/.test(call)) turn.text.push(call);
      for (const match of call.matchAll(skillFilePattern)) addInvocation(turn, match[1], "read");
    }
  }
  return linkNextPrompts(turns);
}

function linkNextPrompts(turns) {
  turns.forEach((turn, index) => {
    turn.nextPrompt = turns[index + 1]?.prompt ?? null;
  });
  return turns;
}

// A session started inside an agent's temporary scratch folder is a test the agent
// ran, such as a trigger probe, not the user's own work.
export function fromScratchFolder(cwd) {
  return /[\\/](?:te?mp)[\\/](?:.*[\\/])?(?:claude|scratchpad)/i.test(cwd ?? "");
}

export function looksLikeCorrection(prompt) {
  if (!prompt) return false;
  const firstLine = prompt.replace(/<[^>]+>[^<]*<\/[^>]+>/g, "").trim();
  return correctionPattern.test(firstLine);
}

// One flash per skill per turn. `spec` is the skill's own tracer spec, if any:
// { lands: ["regex", ...], with: ["other-skill", ...] }.
// A run is held only to what its own version of the skill asked: when the log kept
// the skill text as loaded and that text never asks for a check, the check is set
// aside as unasked instead of counted as a miss.
export function flashTurn(turn, specs, known) {
  const text = turn.text.join("\n");
  const fired = new Set(turn.invocations.map((invocation) => invocation.slug));

  return turn.invocations.map(({ slug, how }) => {
    const spec = specs[slug] ?? {};
    const body = turn.bodies?.[slug];
    const asked = (pattern) => !body || new RegExp(pattern, "i").test(body);
    const unasked = [
      ...(spec.lands ?? []).filter((pattern) => !asked(pattern)).map((pattern) => `/${pattern}/`),
      ...(spec.with ?? []).filter((other) => body && !body.includes(other))
    ];
    // A turn that left no reply in the log has nothing for the words to land in.
    const noReply = !text.trim();
    const lands = noReply ? [] : (spec.lands ?? []).filter(asked).map((pattern) => ({ pattern, hit: new RegExp(pattern, "i").test(text) }));
    const withSkills = (spec.with ?? [])
      .filter((other) => !body || body.includes(other))
      .map((other) => ({ skill: other, hit: fired.has(other) }));
    return {
      slug,
      how,
      at: turn.at,
      prompt: turn.prompt,
      onDisk: known ? known.has(slug) : null,
      lands,
      with: withSkills,
      unasked,
      noReply,
      // Every skill and tool the turn used, for checking what an agent says it did.
      loaded: [...fired],
      tools: turn.tools ?? [],
      turnBodies: turn.bodies ?? {},
      skillReads: turn.skillReads ?? [],
      compactedAfter: Boolean(turn.compactedAfter),
      // Kept for a reader who judges the run; never printed whole.
      reply: text,
      body: body ?? null,
      kickedBack: [...turn.steers, turn.nextPrompt].some(looksLikeCorrection),
      nextPrompt: turn.nextPrompt,
      steers: turn.steers ?? []
    };
  });
}

export function misses(flash) {
  const found = [];
  for (const land of flash.lands) if (!land.hit) found.push(`did not land: /${land.pattern}/`);
  for (const other of flash.with) if (!other.hit) found.push(`ran without ${other.skill}`);
  if (flash.kickedBack) found.push("a steer or the next prompt reads as a correction");
  return found;
}

export function summarize(flashes) {
  const bySkill = new Map();
  for (const flash of flashes) {
    const row = bySkill.get(flash.slug) ?? {
      slug: flash.slug,
      fired: 0,
      how: { slash: 0, model: 0, read: 0 },
      last: null,
      landsChecked: 0,
      landed: 0,
      withChecked: 0,
      withHit: 0,
      kickedBack: 0,
      onDisk: flash.onDisk
    };
    row.fired += 1;
    row.how[flash.how] += 1;
    if (flash.at && (!row.last || flash.at > row.last)) row.last = flash.at;
    if (flash.lands.length > 0) {
      row.landsChecked += 1;
      if (flash.lands.every((land) => land.hit)) row.landed += 1;
    }
    if (flash.with.length > 0) {
      row.withChecked += 1;
      if (flash.with.every((other) => other.hit)) row.withHit += 1;
    }
    if (flash.kickedBack) row.kickedBack += 1;
    bySkill.set(flash.slug, row);
  }
  return [...bySkill.values()].sort((a, b) => b.fired - a.fired || a.slug.localeCompare(b.slug));
}
