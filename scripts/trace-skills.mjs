// Fire tracer bullets at every skill run found in the local Claude Code and Codex
// session logs, and print where they landed. Reads only; writes nothing.
//
//   npm run trace -- [--since 2026-12-01] [--skill slug] [--misses 10] [--json]
//                    [--judge [--judge-model sonnet]] [--html report.html]
//                    [--inspect [--inspect-model auto] [--inspect-max 10]]
//                    [--norms [--norms-model sonnet]]
//
// --judge asks a model, headless and without tools, to read each flagged run and
// say whether the miss is real; verdicts are cached in ~/.cache/sofia-tracers.
// --inspect is customs: a sample of runs (one in three, and the first of each skill
// version) is put to the agent that ran it, in a throwaway copy of its session that
// is never saved, and its declaration is checked against the log.
// --norms turns the skills and instruction files this user can change into norms
// and looks for pairs that cannot both be followed.
// --html writes a self-contained visual report.
// Every model call runs on the claude CLI's own login: on a subscription it spends
// the plan's usage, not money. Each answer is cached, so a run is asked once.
//
// A skill's expectations live in its own skill.meta.json under "tracers", which
// the model never loads, or in ~/.agents/tracers.json for skills from elsewhere.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir, hostname, tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { checkDeclaration, checkPairs, declarationSchema, inspectionPrompt, lastContextTokens, nextModel, normPrompt, normSchema, pairPrompt, pairSchema, sampleForInspection, textErrata } from "./lib/customs.mjs";
import { applyVerdict, diagnose } from "./lib/trace-doctor.mjs";
import { judgeAll, judgeKey, verdictSchema } from "./lib/trace-judge.mjs";
import { renderReport, runsPerWeek } from "./lib/trace-report.mjs";
import { flashTurn, fromScratchFolder, looksLikeCorrection, misses, parseClaudeSession, parseCodexSession, summarize } from "./lib/tracers.mjs";

const home = homedir();
const { values: options } = parseArgs({
  options: {
    since: { type: "string" },
    skill: { type: "string" },
    misses: { type: "string", default: "10" },
    json: { type: "boolean", default: false },
    judge: { type: "boolean", default: false },
    "judge-model": { type: "string", default: "sonnet" },
    inspect: { type: "boolean", default: false },
    "inspect-model": { type: "string", default: "auto" },
    "inspect-max": { type: "string", default: "10" },
    norms: { type: "boolean", default: false },
    "norms-model": { type: "string", default: "sonnet" },
    html: { type: "string" }
  }
});

function walk(dir, depth, visit) {
  if (depth < 0 || !existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory() || (entry.isSymbolicLink() && statSync(path, { throwIfNoEntry: false })?.isDirectory())) {
      walk(path, depth - 1, visit);
    } else {
      visit(path, entry.name);
    }
  }
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function readJson(path) {
  return existsSync(path) ? parseJson(readFileSync(path, "utf8")) : null;
}

const sessions = [];
const claudeProjects = join(home, ".claude", "projects");
if (existsSync(claudeProjects)) {
  for (const project of readdirSync(claudeProjects)) {
    const dir = join(claudeProjects, project);
    if (!statSync(dir).isDirectory()) continue;
    for (const name of readdirSync(dir)) {
      if (name.endsWith(".jsonl")) sessions.push({ path: join(dir, name), parse: parseClaudeSession });
    }
  }
}
walk(join(home, ".codex", "sessions"), 4, (path, name) => {
  if (name.endsWith(".jsonl")) sessions.push({ path, parse: parseCodexSession });
});

// Every installed skill, from wherever this machine keeps them, including the
// project folders the sessions ran in.
const known = new Set();
const specs = {};
const projectDirs = new Set();
for (const session of sessions) {
  // The path is still JSON-escaped here: Windows backslashes arrive doubled.
  const raw = readFileSync(session.path, "utf8").match(/"cwd":("(?:[^"\\]|\\.)*")/)?.[1];
  const cwd = raw ? parseJson(raw) : null;
  session.cwd = cwd;
  if (cwd) projectDirs.add(cwd);
}
const skillRoots = [
  // This repository's own skills first, so a spec being edited here is the one used.
  [join(dirname(fileURLToPath(import.meta.url)), "..", "skills"), 2],
  ...[...projectDirs].flatMap((dir) => [[join(dir, ".claude", "skills"), 2], [join(dir, ".agents", "skills"), 2]]),
  [join(home, ".claude", "skills"), 2],
  [join(home, ".claude", "plugins"), 7],
  [join(home, ".codex", "skills"), 3],
  [join(home, ".agents", "skills"), 2]
];
for (const [root, depth] of skillRoots) {
  walk(root, depth, (path, name) => {
    if (name !== "SKILL.md") return;
    const dir = dirname(path);
    const slug = basename(dir);
    known.add(slug);
    const tracers = readJson(join(dir, "skill.meta.json"))?.tracers;
    if (tracers && !specs[slug]) specs[slug] = tracers;
  });
}
Object.assign(specs, readJson(join(home, ".agents", "tracers.json")) ?? {});

// What this user has installed for every project, and how Claude Code's settings
// show each one to the model, so a skill that never runs can be told apart from
// one the settings hide.
const installed = new Map();
for (const [agent, root] of [["claude", join(home, ".claude", "skills")], ["codex", join(home, ".codex", "skills")], ["agents", join(home, ".agents", "skills")]]) {
  walk(root, 2, (path, name) => {
    if (name === "SKILL.md" && !installed.has(basename(dirname(path)))) installed.set(basename(dirname(path)), agent);
  });
}
const overrides = readJson(join(home, ".claude", "settings.json"))?.skillOverrides ?? {};

const flashes = [];
const tests = [];
for (const { path, parse, cwd } of sessions) {
  const turns = parse(readFileSync(path, "utf8").split("\n"), known);
  for (const turn of turns) {
    for (const flash of flashTurn(turn, specs, known)) (fromScratchFolder(cwd) ? tests : flashes).push({ ...flash, session: path, cwd });
  }
}

const selected = flashes
  .filter((flash) => !options.since || (flash.at ?? "") >= options.since)
  .filter((flash) => !options.skill || flash.slug === options.skill)
  .sort((a, b) => (a.at ?? "").localeCompare(b.at ?? ""));

const rows = summarize(selected);
const ran = new Set(rows.map((row) => row.slug));
const idle = [...installed]
  .filter(([slug]) => !ran.has(slug))
  .map(([slug, agent]) => ({ slug, agent, shown: overrides[slug] ?? "on" }))
  .sort((a, b) => (a.shown === "on" ? 0 : 1) - (b.shown === "on" ? 0 : 1) || a.slug.localeCompare(b.slug));
const missed = selected
  .map((flash) => ({ ...flash, misses: misses(flash) }))
  .filter((flash) => flash.misses.length > 0);

// Verdicts from earlier runs stay valid: a run's logs do not change.
const cacheDir = join(home, ".cache", "sofia-tracers");
const cacheFile = join(cacheDir, "verdicts.json");
const verdictCache = readJson(cacheFile) ?? {};
let judgeSummary = null;
// Model calls run from a scratch folder, so even a stray log of one is left out as a test.
const scratch = join(tmpdir(), "claude", "sofia-tracer-judge");
// One headless call: no tools, no settings or hooks, no MCP servers, nothing saved.
function askClaude({ prompt, model, schema, cwd = scratch, resume = null }) {
  mkdirSync(scratch, { recursive: true });
  const args = ["-p", "--model", model, "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", "--disable-slash-commands",
    "--output-format", "json", "--json-schema", JSON.stringify(schema)];
  // A resumed session is forked first, so the agent's own log is never touched.
  if (resume) args.push("--resume", resume, "--fork-session");
  const result = spawnSync("claude", args, { input: prompt, cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 600_000 });
  if (result.error) throw result.error;
  const out = parseJson(result.stdout);
  if (!out || out.is_error) throw new Error(String(out?.result ?? (result.stderr || "no output")).slice(0, 300));
  if (!out.structured_output) throw new Error("the answer did not match the schema");
  return out.structured_output;
}
const saveCache = (name, value) => {
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(join(cacheDir, name), JSON.stringify(value, null, 2));
};
if (options.judge) {
  const model = options["judge-model"];
  const pending = missed.filter((flash) => !verdictCache[judgeKey(flash)]);
  if (pending.length > 0 && !options.json) console.error(`Judging ${pending.length} flagged runs with ${model}…`);
  const { judged, failures } = await judgeAll(missed, { cache: verdictCache, run: async (prompt) => askClaude({ prompt, model, schema: verdictSchema }) });
  saveCache("verdicts.json", verdictCache);
  for (const failure of failures) console.error(`  could not judge ${failure.key}: ${failure.error}`);
  judgeSummary = { model, judged, failures: failures.length };
}
const verdictOf = (flash) => verdictCache[judgeKey(flash)] ?? null;

// Customs. Only Claude Code runs can be asked: a Codex session cannot be forked yet.
const inspectionCache = readJson(join(cacheDir, "inspections.json")) ?? {};
// Only skills this repository owns go through customs: the ones a finding can change.
const repoSkills = join(dirname(fileURLToPath(import.meta.url)), "..", "skills");
const owned = new Set((existsSync(repoSkills) ? readdirSync(repoSkills) : []).filter((slug) => existsSync(join(repoSkills, slug, "SKILL.md"))));
const sample = sampleForInspection(selected.filter((flash) => owned.has(flash.slug)), { key: judgeKey });
// Newest first, one skill at a time, so a small cap still reaches every skill.
function spread(list) {
  const queues = new Map();
  for (const item of [...list].sort((a, b) => (b.flash.at ?? "").localeCompare(a.flash.at ?? ""))) queues.set(item.flash.slug, [...(queues.get(item.flash.slug) ?? []), item]);
  const order = [];
  while ([...queues.values()].some((queue) => queue.length > 0)) for (const queue of queues.values()) if (queue.length > 0) order.push(queue.shift());
  return order;
}
// A turn the session later compacted is gone from the agent's context: asking it would get a guess.
const askable = ({ flash }) => !flash.session.includes(`${join(".codex", "sessions")}`) && !flash.noReply && !flash.compactedAfter && flash.cwd && existsSync(flash.cwd);
let customsNote = null;
if (options.inspect) {
  const chosen = options["inspect-model"];
  const tokensOf = (flash) => lastContextTokens(readFileSync(flash.session, "utf8").split("\n"));
  // A run is asked when it has no answer yet, or when its answer came back empty and a larger model is left.
  const candidates = sample.filter(askable).filter(({ flash }) => !inspectionCache[judgeKey(flash)] || nextModel(inspectionCache[judgeKey(flash)], null, chosen));
  const pending = spread(candidates).slice(0, Number(options["inspect-max"]));
  if (pending.length > 0 && !options.json) console.error(`Customs: asking ${pending.length} runs, in throwaway copies of their sessions…`);
  let failed = 0;
  const used = new Set();
  for (const { flash } of pending) {
    const key = judgeKey(flash);
    const tokens = tokensOf(flash);
    // Up the ladder until the agent still has the turn, or no larger model is left.
    for (let model = nextModel(inspectionCache[key], tokens, chosen); model; model = nextModel(inspectionCache[key], tokens, chosen)) {
      try {
        const declaration = askClaude({ prompt: inspectionPrompt(flash), model, schema: declarationSchema, cwd: flash.cwd, resume: basename(flash.session, ".jsonl") });
        inspectionCache[key] = { declaration, model, tokens, askedAt: new Date().toISOString() };
        saveCache("inspections.json", inspectionCache);
        used.add(model);
        if (!options.json) console.error(`  ${flash.slug} ${(flash.at ?? "").slice(0, 16)}: answered by ${model}${tokens ? ` (${Math.round(tokens / 1000)}k tokens)` : ""}`);
      } catch (error) {
        failed += 1;
        console.error(`  could not ask ${key} with ${model}: ${String(error?.message ?? error)}`);
        break;
      }
    }
  }
  customsNote = { model: [...used].join(", ") || chosen, failed };
}
const inspections = sample.map(({ flash, why }) => {
  const canAsk = askable({ flash });
  const answer = canAsk ? inspectionCache[judgeKey(flash)] : null;
  return { flash, why, askable: canAsk, compacted: flash.compactedAfter, declaration: answer?.declaration ?? null, model: answer?.model ?? null, check: answer ? checkDeclaration(flash, answer.declaration, { known }) : null };
});

// Errata in the text of the skills this repository owns. Exact, and free.
const errata = [];
const ownedSkills = [];
for (const slug of owned) {
  const dir = join(repoSkills, slug);
  const skillFile = join(dir, "SKILL.md");
  const files = new Set();
  walk(dir, 4, (path) => files.add(path.slice(dir.length + 1).replace(/\\/g, "/")));
  const body = readFileSync(skillFile, "utf8");
  ownedSkills.push({ path: skillFile, level: "skill", source: slug, text: body });
  const items = textErrata({ slug, body, files, skills: known });
  if (items.length > 0) errata.push({ slug, items });
}

// Norms from what this user can change: their own skills, their global
// instructions, and the instruction files of the projects their sessions ran in.
const normsCache = readJson(join(cacheDir, "norms.json")) ?? { files: {} };
let conflicts = [];
let normsNote = null;
if (options.norms) {
  const model = options["norms-model"];
  const files = [...ownedSkills];
  const globalFile = join(home, ".claude", "CLAUDE.md");
  if (existsSync(globalFile)) files.push({ path: globalFile, level: "user", source: "~/.claude/CLAUDE.md", text: readFileSync(globalFile, "utf8") });
  const realDirs = new Set(sessions.filter((session) => session.cwd && !fromScratchFolder(session.cwd)).map((session) => session.cwd));
  for (const dir of realDirs) {
    for (const name of ["CLAUDE.md", "AGENTS.md"]) {
      const path = join(dir, name);
      if (existsSync(path)) files.push({ path, level: "project", project: dir, source: `${basename(dir)}/${name}`, text: readFileSync(path, "utf8") });
    }
  }
  let failed = 0;
  const norms = [];
  const used = new Set();
  for (const file of files) {
    const hash = createHash("sha256").update(normPrompt(file)).digest("hex");
    used.add(hash);
    if (!normsCache.files[hash]) {
      try {
        if (!options.json) console.error(`  reading the rules in ${file.source}…`);
        normsCache.files[hash] = askClaude({ prompt: normPrompt(file), model, schema: normSchema }).norms;
        saveCache("norms.json", normsCache);
      } catch (error) {
        failed += 1;
        console.error(`  could not read ${file.source}: ${String(error?.message ?? error)}`);
        continue;
      }
    }
    for (const norm of normsCache.files[hash]) norms.push({ ...norm, file: file.path, level: file.level, project: file.project ?? null, source: file.source });
  }
  // Rules from files that changed or went away are dropped from the cache.
  normsCache.files = Object.fromEntries(Object.entries(normsCache.files).filter(([hash]) => used.has(hash)));
  saveCache("norms.json", normsCache);
  // A model proposes the pairs that may pull apart; the logic decides each one.
  // Keyed by the whole prompt, so new rules or new instructions ask again.
  const pairsKey = createHash("sha256").update(pairPrompt(norms)).digest("hex");
  if (!normsCache.pairs?.[pairsKey] && norms.length > 0) {
    try {
      if (!options.json) console.error(`  looking for pairs among ${norms.length} rules…`);
      normsCache.pairs = { [pairsKey]: askClaude({ prompt: pairPrompt(norms), model, schema: pairSchema }).pairs };
      saveCache("norms.json", normsCache);
    } catch (error) {
      failed += 1;
      console.error(`  could not look for pairs: ${String(error?.message ?? error)}`);
    }
  }
  const proposed = normsCache.pairs?.[pairsKey] ?? [];
  // Which files' rules can meet: instruction files always load; two skills meet when
  // the log shows them in one turn, or both are shown to the model. Every run counts,
  // not only the selected ones: a clash between skills never seen together is watched.
  const seenTogether = new Set(flashes.flatMap((flash) => (flash.loaded ?? []).map((other) => `${flash.slug}\0${other}`)));
  const slugOf = (path) => (path.endsWith("SKILL.md") ? basename(dirname(path)) : null);
  const together = (fileA, fileB) => {
    const [a, b] = [slugOf(fileA), slugOf(fileB)];
    if (a && overrides[a] === "off") return "never";
    if (b && overrides[b] === "off") return "never";
    if (a && b) return seenTogether.has(`${a}\0${b}`) ? "seen" : "possible";
    const skill = a ?? b;
    return skill && selected.some((flash) => flash.slug === skill) ? "seen" : "possible";
  };
  conflicts = checkPairs(norms, proposed, { together });
  normsNote = { model, files: files.length, norms: norms.length, proposed: proposed.length, failed };
}

const findings = diagnose({ flashes: selected, idle, verdictOf, inspections, conflicts, errata });
const judgedCount = missed.filter(verdictOf).length;
// The table and the page count runs as judged; without verdicts this is the raw count.
const judgedRows = summarize(selected.map((flash) => applyVerdict(flash, verdictOf(flash))));
const judgeNote = judgedCount > 0 ? { model: judgeSummary?.model ?? "a model", judged: judgedCount, unjudged: missed.length - judgedCount, failures: judgeSummary?.failures ?? 0 } : null;

if (options.html) {
  // "~/" works on every shell, including cmd.exe, which npm uses on Windows.
  const htmlPath = options.html.replace(/^~(?=[\\/])/, home);
  mkdirSync(dirname(htmlPath), { recursive: true });
  const times = selected.map((flash) => flash.at).filter(Boolean).sort();
  writeFileSync(
    htmlPath,
    renderReport({
      machine: hostname(),
      generatedAt: new Date().toISOString(),
      period: { from: options.since ?? times[0], to: times.at(-1) },
      runs: selected.length,
      sessions: new Set(selected.map((flash) => flash.session)).size,
      tests: tests.length,
      installed: installed.size,
      rows: judgedRows,
      idle,
      findings,
      specs: Object.keys(specs),
      weeks: runsPerWeek(selected),
      judge: judgeNote,
      customs: { inspections, sampled: sample.length, note: customsNote, norms: normsNote, conflicts: conflicts.length, errata: errata.reduce((sum, item) => sum + item.items.length, 0) }
    })
  );
  if (!options.json) console.error(`Wrote ${htmlPath}`);
}

if (options.json) {
  // The reply and skill text are for the judge; the JSON stays small.
  const lean = (flash) => ({ ...flash, reply: undefined, body: undefined, tools: undefined, verdict: verdictOf(flash) });
  const customs = inspections.map(({ flash, why, declaration, check }) => ({ run: judgeKey(flash), why, declaration, check }));
  console.log(JSON.stringify({ rows, missed: missed.map(lean), idle, findings, specs: Object.keys(specs), testRuns: tests.length, customs, conflicts }, null, 2));
  process.exit(0);
}

function ratio(hit, checked) {
  return checked === 0 ? "·" : `${hit}/${checked}`;
}

function oneLine(text, width) {
  const flat = (text ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return flat.length > width ? `${flat.slice(0, width - 1)}…` : flat;
}

const table = judgedRows.map((row) => ({
  skill: row.onDisk === false ? `${row.slug} (?)` : row.slug,
  fired: String(row.fired),
  "slash/model/read": `${row.how.slash}/${row.how.model}/${row.how.read}`,
  last: (row.last ?? "").slice(0, 10),
  landed: ratio(row.landed, row.landsChecked),
  paired: ratio(row.withHit, row.withChecked),
  "kicked back": String(row.kickedBack)
}));
const headers = Object.keys(table[0] ?? { skill: "" });
const widths = headers.map((header) => Math.max(header.length, ...table.map((row) => row[header].length)));
const line = (cells) => cells.map((cell, index) => cell.padEnd(widths[index])).join("  ");

console.log(`${selected.length} skill runs in ${new Set(selected.map((flash) => flash.session)).size} sessions; tracer specs for ${Object.keys(specs).length} skills.`);
console.log(`${tests.length} runs from agents' scratch folders (tests such as trigger probes) are left out.\n`);
console.log(line(headers));
for (const row of table) console.log(line(headers.map((header) => row[header])));
console.log("\nlanded: every tracer phrase appeared in the reply · paired: the skills it relies on ran too · · = no spec · (?) = not on disk: built in, renamed, or removed");

if (idle.length > 0 && !options.skill) {
  const visible = idle.filter((skill) => skill.shown === "on");
  const hidden = idle.filter((skill) => skill.shown !== "on");
  console.log(`\nInstalled but never ran${options.since ? ` since ${options.since}` : ""}: ${idle.length} of ${installed.size}.`);
  if (visible.length > 0) console.log(`  shown to the model: ${visible.map((skill) => skill.slug).join(", ")}`);
  if (hidden.length > 0) console.log(`  hidden by skillOverrides: ${hidden.map((skill) => `${skill.slug} (${skill.shown})`).join(", ")}`);
}

const limit = Number(options.misses);
if (missed.length > 0 && limit > 0) {
  console.log(`\nLatest ${Math.min(limit, missed.length)} of ${missed.length} flashes to follow up:`);
  for (const flash of missed.slice(-limit)) {
    console.log(`\n  ${(flash.at ?? "").slice(0, 16)}  ${flash.slug} (${flash.how})  ${basename(flash.session)}`);
    console.log(`    asked: ${oneLine(flash.prompt, 100)}`);
    for (const reason of flash.misses) console.log(`    - ${reason}`);
    if (flash.kickedBack) {
      const said = [...flash.steers, flash.nextPrompt].find(looksLikeCorrection);
      console.log(`    said: ${oneLine(said, 100)}`);
    }
  }
}
