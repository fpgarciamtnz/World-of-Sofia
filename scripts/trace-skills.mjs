// Fire tracer bullets at every skill run found in the local Claude Code and Codex
// session logs, and print where they landed. Reads only; writes nothing.
//
//   npm run trace -- [--since 2026-12-01] [--skill slug] [--misses 10] [--json]
//
// A skill's expectations live in its own skill.meta.json under "tracers", which
// the model never loads, or in ~/.agents/tracers.json for skills from elsewhere.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { flashTurn, looksLikeCorrection, misses, parseClaudeSession, parseCodexSession, summarize } from "./lib/tracers.mjs";

const home = homedir();
const { values: options } = parseArgs({
  options: {
    since: { type: "string" },
    skill: { type: "string" },
    misses: { type: "string", default: "10" },
    json: { type: "boolean", default: false }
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

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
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
  const cwd = readFileSync(session.path, "utf8").match(/"cwd":"([^"]+)"/)?.[1];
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
    const dir = path.slice(0, -"/SKILL.md".length);
    const slug = dir.split("/").pop();
    known.add(slug);
    const tracers = readJson(join(dir, "skill.meta.json"))?.tracers;
    if (tracers && !specs[slug]) specs[slug] = tracers;
  });
}
Object.assign(specs, readJson(join(home, ".agents", "tracers.json")) ?? {});

const flashes = [];
for (const { path, parse } of sessions) {
  const turns = parse(readFileSync(path, "utf8").split("\n"), known);
  for (const turn of turns) {
    for (const flash of flashTurn(turn, specs, known)) flashes.push({ ...flash, session: path });
  }
}

const selected = flashes
  .filter((flash) => !options.since || (flash.at ?? "") >= options.since)
  .filter((flash) => !options.skill || flash.slug === options.skill)
  .sort((a, b) => (a.at ?? "").localeCompare(b.at ?? ""));

const rows = summarize(selected);
const missed = selected
  .map((flash) => ({ ...flash, misses: misses(flash) }))
  .filter((flash) => flash.misses.length > 0);

if (options.json) {
  console.log(JSON.stringify({ rows, missed, specs: Object.keys(specs) }, null, 2));
  process.exit(0);
}

function ratio(hit, checked) {
  return checked === 0 ? "·" : `${hit}/${checked}`;
}

function oneLine(text, width) {
  const flat = (text ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return flat.length > width ? `${flat.slice(0, width - 1)}…` : flat;
}

const table = rows.map((row) => ({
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

console.log(`${selected.length} skill runs in ${new Set(selected.map((flash) => flash.session)).size} sessions; tracer specs for ${Object.keys(specs).length} skills.\n`);
console.log(line(headers));
for (const row of table) console.log(line(headers.map((header) => row[header])));
console.log("\nlanded: every tracer phrase appeared in the reply · paired: the skills it relies on ran too · · = no spec · (?) = not on disk: built in, renamed, or removed");

const limit = Number(options.misses);
if (missed.length > 0 && limit > 0) {
  console.log(`\nLatest ${Math.min(limit, missed.length)} of ${missed.length} flashes to follow up:`);
  for (const flash of missed.slice(-limit)) {
    console.log(`\n  ${(flash.at ?? "").slice(0, 16)}  ${flash.slug} (${flash.how})  ${flash.session.split("/").pop()}`);
    console.log(`    asked: ${oneLine(flash.prompt, 100)}`);
    for (const reason of flash.misses) console.log(`    - ${reason}`);
    if (flash.kickedBack) {
      const said = [...flash.steers, flash.nextPrompt].find(looksLikeCorrection);
      console.log(`    said: ${oneLine(said, 100)}`);
    }
  }
}
