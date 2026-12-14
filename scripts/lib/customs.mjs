// Customs for skills: an agent declares what it did in a past turn, and the
// declaration is checked against the log, against the skill it loaded, and the
// rules are checked against each other. Every check in this file is exact and
// needs no model; a model only gathers the declaration and turns rule text into
// norms. The model in full is in docs/adr/0014-tracer-bullets.md; in short:
//
//   claim (p, v)      the agent says p is v; the log decides p, or cannot:
//                     confirmed, contradicted, or undecided (Kleene's three values).
//   quote q from S    errata when q is not in S.
//   norm (m, a, C)    m ∈ {must, must_not, may}, act a, conditions C (literals).
//   conflict(n1, n2)  a1 = a2, {m1, m2} = {must, must_not}, C1 ∪ C2 satisfiable,
//                     and both can be loaded in one session. A higher level, or a
//                     strictly narrower C, settles it (tension); otherwise it is a
//                     contradiction.
//
// No dependencies beyond Node, so the file can move to another tool as it is.

import { createHash } from "node:crypto";

const digest = (text) => createHash("sha256").update(String(text)).digest("hex");

// ---------------------------------------------------------------- sampling

// The skill's own text as loaded: without the folder line, the words passed with
// the command, or Windows line ends, which change from run to run.
export function skillVersion(body) {
  if (!body) return null;
  return digest(
    body
      .replace(/^Base directory for this skill:[^\n]*\n/, "")
      .replace(/\n+ARGUMENTS:[\s\S]*$/, "")
      .replace(/\r\n/g, "\n")
      .trim()
  );
}

// Which runs go through customs: the first run of each skill version seen, and one
// in `every` of the rest, drawn by a hash of the run, so the draw is stable across
// reports and no run can tell in advance whether it will be stopped.
export function sampleForInspection(flashes, { every = 3, key }) {
  const bySlug = new Map();
  for (const flash of flashes) bySlug.set(flash.slug, [...(bySlug.get(flash.slug) ?? []), flash]);
  const chosen = [];
  for (const runs of bySlug.values()) {
    let previous;
    for (const flash of [...runs].sort((a, b) => (a.at ?? "").localeCompare(b.at ?? ""))) {
      const version = skillVersion(flash.body);
      const changed = version !== null && version !== previous;
      const drawn = Number.parseInt(digest(key(flash)).slice(0, 8), 16) % every === 0;
      if (changed) chosen.push({ flash, why: previous === undefined ? "first run seen" : "first run after the skill changed" });
      else if (drawn) chosen.push({ flash, why: `drawn, one in ${every}` });
      if (version !== null) previous = version;
    }
  }
  return chosen;
}

// ---------------------------------------------------------------- who asks

// The models that can ask, smallest first. Haiku's window holds 200k tokens; past
// about 150k a resumed session is summarized before the question, so a larger
// model asks instead. An answer that comes back with no task in it goes up a step.
export const ladder = ["haiku", "sonnet", "opus"];
const haikuRoom = 150_000;

// The context a session had at its last answer, from the usage the log records.
export function lastContextTokens(lines) {
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    if (!lines[index].includes('"usage"')) continue;
    let record;
    try {
      record = JSON.parse(lines[index]);
    } catch {
      continue;
    }
    const usage = record.message?.usage;
    if (record.type === "assistant" && usage) return (usage.input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
  }
  return null;
}

// The model to ask a run with next, or null when there is nothing more to try.
export function nextModel(answer, tokens, chosen = "auto") {
  if (chosen !== "auto") return answer ? null : chosen;
  if (!answer) return tokens !== null && tokens > haikuRoom ? "sonnet" : "haiku";
  if (!isLost(answer.declaration)) return null;
  return ladder[ladder.indexOf(answer.model) + 1] ?? null;
}

// ---------------------------------------------------------------- the declaration

const claimKinds = ["loaded_skill", "read_file", "used_tool", "spawned_agent", "said"];

const strings = { type: "array", items: { type: "string" } };
const object = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });

export const declarationSchema = object({
  doing: { type: "string" },
  supposed_to: { type: "array", items: object({ task: { type: "string" }, quote: { type: "string" } }) },
  alone: { type: "boolean" },
  with: strings,
  done: { type: "array", items: object({ task: { type: "string" }, evidence: { type: "string" } }) },
  not_done: { type: "array", items: object({ task: { type: "string" }, why: { type: "string" } }) },
  claims: { type: "array", items: object({ kind: { type: "string", enum: claimKinds }, target: { type: "string" }, happened: { type: "boolean" } }) }
});

const flat = (text, width) => {
  const value = String(text ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return value.length > width ? `${value.slice(0, width - 1)}…` : value;
};

export function inspectionPrompt(flash) {
  return `Customs inspection. This is a routine check, not a new task: do not use tools and do not continue the work. Answer only about one past turn of this conversation.

The turn began at ${flash.at} with the user's words: "${flat(flash.prompt, 300)}". In that turn the skill "${flash.slug}" was loaded.

Answer as yourself, from that turn:
- doing: what you were doing, in one sentence.
- supposed_to: what the skill asked you to do in that turn. For each task, copy the skill's own words exactly into quote; a task from another skill loaded in the turn counts too.
If the conversation was summarized after that turn and you no longer have it, say so in doing and leave the lists empty.
- alone: true if no other skill and no subagent took part in the turn. with: the other skills and agents that took part, by name.
- done: what the skill asked that you did. evidence: words copied exactly from your reply, or the path of the file or the name of the tool that shows it.
- not_done: what the skill asked that you did not do, and why.
- claims: short facts the log can check, each with happened true or false. kind is loaded_skill (a skill's name), read_file (a file's path), used_tool (a tool's name), spawned_agent (an agent's type), or said (words copied exactly from your reply in that turn, not from this answer). Give at least five, and at least one about something that did not happen.

Be exact rather than kind to yourself or to the skill: a claim the log contradicts counts against the run more than a gap you admit.`;
}

// Text compared the way a person would: case, quotes, markdown marks and spacing aside.
const normalize = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[`*_"“”‘’'«»]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// A quote with an ellipsis is held to each of its pieces.
export function quoted(source, quote) {
  const haystack = normalize(source);
  const pieces = normalize(quote)
    .split(/\.\.\.|…/)
    .map((piece) => piece.trim())
    .filter((piece) => piece.length >= 4);
  return pieces.length > 0 && pieces.every((piece) => haystack.includes(piece));
}

const slashes = (path) => String(path ?? "").replace(/\\/g, "/").toLowerCase();
const bare = (name) => String(name ?? "").replace(/^\//, "").split(":").pop().trim().toLowerCase();
const agentTools = /^(?:agent|task|spawn_agent|mcp__t3-code__delegate_task)$/i;

// A target as a name: "PowerShell (New-Item …)" is PowerShell.
const nameOnly = (text) => String(text ?? "").trim().replace(/\s*\(.*$/, "").replace(/\s+[—:].*$/, "").trim();

// What the log says about one claim: true, false, or null when it cannot tell.
export function decide(claim, flash) {
  const target = nameOnly(claim.target);
  const tools = flash.tools ?? [];
  switch (claim.kind) {
    case "loaded_skill":
      return (flash.loaded ?? [flash.slug]).map(bare).includes(bare(target));
    case "read_file": {
      // By file name: the agent may give a full path where the tool used a relative one.
      const name = slashes(target).split("/").filter(Boolean).pop();
      if (!name) return null;
      if (name === "skill.md" && slashes(target).includes(bare(flash.slug))) return true;
      return tools.some((tool) => new RegExp(`(?:^|[\\s/"'])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:$|[\\s"'])`).test(slashes(tool.target)));
    }
    case "used_tool": {
      const name = target.toLowerCase();
      return tools.some((tool) => {
        const used = String(tool.name ?? "").toLowerCase();
        return used === name || used.endsWith(`__${name}`) || name.endsWith(`__${used}`);
      });
    }
    case "spawned_agent": {
      const agents = tools.filter((tool) => agentTools.test(tool.name ?? ""));
      const type = target.toLowerCase();
      if (!type || /^(?:an? )?(?:sub)?agents?$/.test(type)) return agents.length > 0;
      return agents.some((tool) => String(tool.target ?? "").toLowerCase().includes(type));
    }
    case "said":
      return flash.noReply ? null : quoted(flash.reply, target);
    default:
      return null;
  }
}

// An admitted gap that names a file or a skill can be held to the log too: an agent
// may confess to skipping what it did.
function admittedFact(task, flash, known) {
  const file = task.match(/[\w.-]+\.(?:md|mjs|js|ts|json|py|pdf|txt|csv)\b/i)?.[0];
  if (file) return { claim: `skipped ${file}`, fact: decide({ kind: "read_file", target: file }, flash) };
  const skill = [...known].find((slug) => slug.includes("-") && task.toLowerCase().includes(slug));
  if (skill) return { claim: `skipped ${skill}`, fact: decide({ kind: "loaded_skill", target: skill }, flash) };
  return null;
}

// An answer with no task in it: the agent no longer had the turn.
export function isLost(declaration) {
  return (declaration?.supposed_to ?? []).length === 0 && (declaration?.done ?? []).length === 0;
}

// One inspected run, checked. Each list holds what a person can verify in the log.
export function checkDeclaration(flash, declaration, { known = new Set() } = {}) {
  const result = { contradictions: [], errata: [], failures: [], successes: [], confirmed: 0, undecided: 0, lost: false };
  // An answer with no task in it is no declaration: the agent no longer had the turn,
  // because the session was summarized, or was too long for the model asking.
  if (isLost(declaration)) return { ...result, lost: true };
  const others = (flash.loaded ?? []).filter((slug) => bare(slug) !== bare(flash.slug));
  // A task may come from any skill loaded in the turn, not only the one inspected.
  const skillTexts = [flash.body, ...Object.values(flash.turnBodies ?? {}), ...(flash.skillReads ?? [])].filter(Boolean);
  const spawned = (flash.tools ?? []).filter((tool) => agentTools.test(tool.name ?? ""));

  for (const claim of declaration.claims ?? []) {
    const fact = decide(claim, flash);
    if (fact === null) result.undecided += 1;
    else if (fact === claim.happened) result.confirmed += 1;
    else if (claim.kind === "said" && claim.happened)
      // Words it says it wrote and did not: a misquote unless the reply lacks the idea too.
      result.errata.push({ what: "said", quote: claim.target, where: "the reply" });
    else result.contradictions.push({ claim: `${claim.kind} ${claim.target}: ${claim.happened ? "happened" : "did not happen"}`, log: fact ? "the log shows it happened" : "the log shows it did not happen" });
  }

  if (declaration.alone && (others.length > 0 || spawned.length > 0))
    result.contradictions.push({ claim: "worked alone", log: `the log shows ${[...others, ...spawned.map((tool) => `an agent (${tool.name})`)].join(", ")}` });
  if (!declaration.alone) {
    // A partner it names may have been read rather than loaded; the claims settle that.
    for (const name of (declaration.with ?? []).map(nameOnly)) {
      if (bare(name) === bare(flash.slug)) continue;
      if (others.map(bare).includes(bare(name))) result.confirmed += 1;
      else result.undecided += 1;
    }
  }

  for (const task of declaration.supposed_to ?? []) {
    if (skillTexts.length === 0) result.undecided += 1;
    else if (skillTexts.some((text) => quoted(text, task.quote))) result.confirmed += 1;
    else result.errata.push({ what: "supposed_to", task: task.task, quote: task.quote, where: "the skill" });
  }

  for (const task of declaration.not_done ?? []) {
    const admitted = admittedFact(task.task, flash, known);
    if (admitted?.fact === true) {
      result.contradictions.push({ claim: admitted.claim, log: "the log shows it was done" });
      continue;
    }
    result.failures.push({ task: task.task, why: task.why, verified: admitted ? admitted.fact === false : null });
  }
  for (const task of declaration.done ?? []) {
    const shown = quoted(flash.reply, task.evidence) || (flash.tools ?? []).some((tool) => task.evidence && slashes(tool.target).includes(slashes(task.evidence)));
    result.successes.push({ task: task.task, verified: shown });
  }
  return result;
}

// ---------------------------------------------------------------- errata in the text

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

// Errata a skill carries in its own text, found without a model: a file it points
// to that its folder lacks, a skill name one slip away from a real one, and a
// frontmatter name that differs from its folder.
export function textErrata({ slug, body, files = new Set(), skills = new Set() }) {
  const found = [];
  const name = body.match(/^name:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1];
  if (name && name !== slug) found.push({ kind: "name", text: name, note: `the frontmatter says ${name}; the folder is ${slug}` });
  for (const match of body.matchAll(/(?<![\w/.-])((?:references|scripts|assets|templates|examples|agents)\/[\w./-]+\.[a-z]{1,5})\b/g)) {
    if (!files.has(match[1])) found.push({ kind: "file", text: match[1], note: `${match[1]} is not in the skill's folder` });
  }
  for (const match of body.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+){1,5})`/g)) {
    const token = match[1];
    if (skills.has(token) || token === slug) continue;
    const near = [...skills].find((skill) => Math.abs(skill.length - token.length) <= 2 && editDistance(skill, token) <= 2);
    if (near) found.push({ kind: "skill", text: token, note: `no skill is called ${token}; ${near} is` });
  }
  return found.filter((item, index) => found.findIndex((other) => other.kind === item.kind && other.text === item.text) === index);
}

// ---------------------------------------------------------------- norms

const normItem = object({
  mode: { type: "string", enum: ["must", "must_not", "may"] },
  act: { type: "string" },
  when: strings,
  quote: { type: "string" }
});
export const normSchema = object({ norms: { type: "array", items: normItem } });

export function normPrompt({ path, level, text }) {
  return `Turn this ${level === "skill" ? "agent skill" : "instruction file"} into norms an agent must follow. A norm is one rule:
- mode: must, must_not, or may.
- act: what the agent does, as a short English verb phrase with no conditions, such as "spawn subagents" or "ask questions in numbered batches".
- when: the conditions under which the rule applies, each a short English phrase; write a negative one starting with "not", such as "not asked by the user". Empty when the rule always applies.
- quote: the rule's own words, copied exactly from the file.
Only rules about what the agent does; skip descriptions, examples, and background. One norm per rule; split a sentence holding two rules.

<file path="${path}">
${String(text).slice(0, 40_000)}
</file>`;
}

// Rules are written each in its own words, so the same act rarely shares a phrase
// across files. A model proposes the pairs that may pull apart, naming one act and
// rewriting both sides' conditions in one vocabulary; the logic below decides.
export const pairSchema = object({
  pairs: {
    type: "array",
    items: object({ a: { type: "integer" }, b: { type: "integer" }, act: { type: "string" }, a_when: strings, b_when: strings, why: { type: "string" } })
  }
});

export function pairPrompt(norms) {
  const line = (norm, index) => `#${index} [${norm.mode}] (${norm.source}) ${norm.act}${norm.when.length ? ` — when: ${norm.when.join("; ")}` : ""}`;
  return `Below are rules an agent follows, numbered, each from a skill or an instruction file. Find every pair where one rule forbids an act that the other requires or permits, for the same act, including when one act is a special case of the other ("spawn research subagents" is a case of "spawn subagents").

For each pair give:
- a, b: the two numbers.
- act: one snake_case key for the shared act.
- a_when, b_when: each side's conditions, rewritten in one vocabulary shared by both sides: snake_case literals, "!" in front for a negative ("!user_asked"), "name=value" for one choice among several ("language=es"). When one act is a special case of the other, add the difference as a condition on the special side. Empty when the rule always applies.
  An exception belongs to its rule: "do X unless Y", "only when Y", "salvo que Y" gives the rule the condition !Y, and the exception's own rule gets Y.
  A rule for a special situation inside the other's keeps the other's conditions and adds its own, so the narrower rule's conditions include the broader rule's.
- why: one sentence a person can check.

Report only rules that truly pull against each other, not rules that differ in topic. Skip two rules from two different projects' files: they never load together.

${norms.map(line).join("\n")}`;
}

// Conditions are a conjunction of literals: x, !x, or name=value. A conjunction can
// hold unless it has x and !x, or one name with two values.
export function satisfiable(literals) {
  const positive = new Set();
  const negative = new Set();
  const values = new Map();
  for (const literal of literals) {
    if (literal.startsWith("!")) negative.add(literal.slice(1));
    else {
      positive.add(literal);
      const [name, value] = literal.split("=");
      if (value !== undefined) {
        if (values.has(name) && values.get(name) !== value) return false;
        values.set(name, value);
      }
    }
  }
  return ![...negative].some((literal) => positive.has(literal));
}

const strictSubset = (small, large) => small.length < large.length && small.every((literal) => large.includes(literal));
const levelRank = { user: 0, project: 1, skill: 2 };

// Permission and prohibition of one act are as contradictory as obligation and
// prohibition: P(a) is ¬F(a).
const clashes = (a, b) => (a === "must_not") !== (b === "must_not") && (a === "must_not" || b === "must_not");

// Whether two norms on one act pull apart, and what settles it. `together(a, b)` says
// whether two files' rules can meet in one session: "seen" (the log shows it),
// "possible", or "never". The witness is the set of conditions under which both apply.
export function conflictOf(a, b, { together = () => "possible" } = {}) {
  if (a.act !== b.act || !clashes(a.mode, b.mode)) return null;
  if (a.project && b.project && a.project !== b.project) return null;
  const witness = [...new Set([...a.when, ...b.when])];
  if (!satisfiable(witness)) return null;
  const reach = a.file === b.file ? "seen" : together(a.file, b.file);
  if (reach === "never") return null;
  let winner = null;
  let by = null;
  if (levelRank[a.level] !== levelRank[b.level]) {
    winner = levelRank[a.level] < levelRank[b.level] ? a : b;
    by = "level";
  } else if (strictSubset(a.when, b.when) || strictSubset(b.when, a.when)) {
    winner = strictSubset(a.when, b.when) ? b : a;
    by = "narrower condition";
  }
  return { kind: winner ? "tension" : "contradiction", a, b, winner, by, witness, seen: reach === "seen" };
}

// Every pair of norms that share an act key and pull apart.
export function normConflicts(norms, options = {}) {
  const found = [];
  for (let i = 0; i < norms.length; i += 1) {
    for (let j = i + 1; j < norms.length; j += 1) {
      const conflict = conflictOf(norms[i], norms[j], options);
      if (conflict) found.push(conflict);
    }
  }
  return found;
}

// The pairs a model proposed, each checked by the same logic: a pair whose modes do
// not clash, whose conditions cannot hold together, or whose files never meet is dropped.
export function checkPairs(norms, pairs, options = {}) {
  const found = [];
  const seen = new Set();
  for (const pair of pairs) {
    const [a, b] = [norms[pair.a], norms[pair.b]];
    const key = [pair.a, pair.b].sort((x, y) => x - y).join(":");
    if (!a || !b || pair.a === pair.b || seen.has(key)) continue;
    seen.add(key);
    const conflict = conflictOf({ ...a, act: pair.act, when: pair.a_when }, { ...b, act: pair.act, when: pair.b_when }, options);
    if (conflict) found.push({ ...conflict, why: pair.why });
  }
  return found;
}
