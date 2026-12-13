// Fire tracer bullets at every skill run found in the local Claude Code and Codex
// session logs, and print where they landed. Reads only; writes nothing.
//
//   npm run trace -- [--since 2026-12-01] [--skill slug] [--misses 10] [--json]
//                    [--judge [--judge-model sonnet]] [--html report.html]
//
// --judge asks a model, headless and without tools, to read each flagged run and
// say whether the miss is real; verdicts are cached in ~/.cache/sofia-tracers.
// --html writes a self-contained visual report.
//
// A skill's expectations live in its own skill.meta.json under "tracers", which
// the model never loads, or in ~/.agents/tracers.json for skills from elsewhere.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir, hostname, tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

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
    for (const flash of flashTurn(turn, specs, known)) (fromScratchFolder(cwd) ? tests : flashes).push({ ...flash, session: path });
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
if (options.judge) {
  const model = options["judge-model"];
  // The judge runs from a scratch folder, so even a stray log of it is left out as a test.
  const judgeDir = join(tmpdir(), "claude", "sofia-tracer-judge");
  mkdirSync(judgeDir, { recursive: true });
  const run = async (prompt) => {
    const result = spawnSync(
      "claude",
      ["-p", "--model", model, "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", "--disable-slash-commands",
        "--output-format", "json", "--json-schema", JSON.stringify(verdictSchema)],
      { input: prompt, cwd: judgeDir, encoding: "utf8", maxBuffer: 32 * 1024 * 1024, timeout: 300_000 }
    );
    if (result.error) throw result.error;
    const out = parseJson(result.stdout);
    if (!out || out.is_error) throw new Error(out?.result ?? (result.stderr || "no output").slice(0, 300));
    return out.structured_output;
  };
  const pending = missed.filter((flash) => !verdictCache[judgeKey(flash)]);
  if (pending.length > 0 && !options.json) console.error(`Judging ${pending.length} flagged runs with ${model}…`);
  const { judged, failures } = await judgeAll(missed, { cache: verdictCache, run });
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(cacheFile, JSON.stringify(verdictCache, null, 2));
  for (const failure of failures) console.error(`  could not judge ${failure.key}: ${failure.error}`);
  judgeSummary = { model, judged, failures: failures.length };
}
const verdictOf = (flash) => verdictCache[judgeKey(flash)] ?? null;
const findings = diagnose({ flashes: selected, idle, verdictOf });
const judgedCount = missed.filter(verdictOf).length;
// The table and the page count runs as judged; without verdicts this is the raw count.
const judgedRows = summarize(selected.map((flash) => applyVerdict(flash, verdictOf(flash))));
const judgeNote = judgedCount > 0 ? { model: judgeSummary?.model ?? "a model", judged: judgedCount, unjudged: missed.length - judgedCount, failures: judgeSummary?.failures ?? 0 } : null;

if (options.html) {
  const times = selected.map((flash) => flash.at).filter(Boolean).sort();
  writeFileSync(
    options.html,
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
      judge: judgeNote
    })
  );
  if (!options.json) console.error(`Wrote ${options.html}`);
}

if (options.json) {
  // The reply and skill text are for the judge; the JSON stays small.
  const lean = (flash) => ({ ...flash, reply: undefined, body: undefined, verdict: verdictOf(flash) });
  console.log(JSON.stringify({ rows, missed: missed.map(lean), idle, findings, specs: Object.keys(specs), testRuns: tests.length }, null, 2));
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
