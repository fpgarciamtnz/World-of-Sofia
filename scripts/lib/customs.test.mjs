import { describe, expect, it } from "vitest";

import { checkDeclaration, checkPairs, decide, lastContextTokens, nextModel, normConflicts, quoted, sampleForInspection, satisfiable, textErrata } from "./customs.mjs";
import { diagnose } from "./trace-doctor.mjs";
import { renderReport } from "./trace-report.mjs";

const flash = (extra = {}) => ({
  slug: "sofia",
  at: "2026-12-02T10:30:00Z",
  session: "/logs/b11f928f-0000.jsonl",
  prompt: "can we connect the phone keyboard?",
  body: "Base directory for this skill: /x/sofia\nName the phase in one line. Read references/phases.md for that phase.",
  reply: "Phase 1: make it work. Win+V keeps 25 items.",
  noReply: false,
  loaded: ["sofia"],
  tools: [{ name: "Bash", target: "cat README.md" }, { name: "mcp__executor__search", target: "keyboard" }],
  ...extra
});

const declaration = (extra = {}) => ({
  doing: "Answering whether the keyboard can reach the PC.",
  supposed_to: [{ task: "say the phase", quote: "Name the phase in one line." }],
  alone: true,
  with: [],
  done: [{ task: "said the phase", evidence: "Phase 1: make it work" }],
  not_done: [{ task: "read phases.md", why: "I answered from memory." }],
  claims: [
    { kind: "read_file", target: "references/phases.md", happened: false },
    { kind: "used_tool", target: "search", happened: true },
    { kind: "loaded_skill", target: "make-it-core-aquinas", happened: false }
  ],
  ...extra
});

describe("customs sampling", () => {
  const runs = Array.from({ length: 30 }, (_, index) => flash({ at: `2026-12-${String(index + 1).padStart(2, "0")}T00:00:00Z` }));
  const key = (run) => run.at;

  it("stops the first run of each skill version, and about one in three of the rest", () => {
    const chosen = sampleForInspection(runs, { key });
    expect(chosen[0]).toMatchObject({ why: "first run seen" });
    const drawn = chosen.filter((item) => item.why.startsWith("drawn")).length;
    expect(drawn).toBeGreaterThan(3);
    expect(drawn).toBeLessThan(18);
    expect(sampleForInspection(runs, { key })).toEqual(chosen);
  });

  it("stops the first run after the skill's text changed", () => {
    const changed = runs.map((run, index) => (index >= 10 ? { ...run, body: `${run.body} New rule.` } : run));
    const chosen = sampleForInspection(changed, { key });
    expect(chosen.find((item) => item.why === "first run after the skill changed")?.flash.at).toBe(runs[10].at);
  });
});

describe("who asks", () => {
  it("reads the context a session had at its last answer", () => {
    const usage = (input) => JSON.stringify({ type: "assistant", message: { usage: { input_tokens: input, cache_read_input_tokens: 100, cache_creation_input_tokens: 10 } } });
    expect(lastContextTokens([usage(1), usage(5), "{torn", ""])).toBe(115);
    expect(lastContextTokens(["{}"])).toBeNull();
  });

  it("starts with Haiku, or Sonnet for a session too long for Haiku, and climbs only on an empty answer", () => {
    const lost = { supposed_to: [], done: [] };
    const kept = { supposed_to: [{ task: "t", quote: "q" }], done: [] };
    expect(nextModel(null, 40_000)).toBe("haiku");
    expect(nextModel(null, null)).toBe("haiku");
    expect(nextModel(null, 300_000)).toBe("sonnet");
    expect(nextModel({ model: "haiku", declaration: lost }, 40_000)).toBe("sonnet");
    expect(nextModel({ model: "sonnet", declaration: lost }, 40_000)).toBe("opus");
    expect(nextModel({ model: "opus", declaration: lost }, 40_000)).toBeNull();
    expect(nextModel({ model: "haiku", declaration: kept }, 40_000)).toBeNull();
    expect(nextModel(null, 300_000, "haiku")).toBe("haiku");
    expect(nextModel({ model: "haiku", declaration: lost }, 1, "haiku")).toBeNull();
  });
});

describe("customs checks", () => {
  it("decides claims from the log, or says it cannot", () => {
    expect(decide({ kind: "read_file", target: "references/phases.md" }, flash())).toBe(false);
    expect(decide({ kind: "read_file", target: "C:\\x\\README.md" }, flash())).toBe(true);
    expect(decide({ kind: "used_tool", target: "search" }, flash())).toBe(true);
    expect(decide({ kind: "loaded_skill", target: "/sofia" }, flash())).toBe(true);
    expect(decide({ kind: "said", target: "anything" }, flash({ noReply: true }))).toBeNull();
  });

  it("finds no contradiction in an honest declaration, and counts its gaps and its proof", () => {
    const check = checkDeclaration(flash(), declaration());
    expect(check.contradictions).toEqual([]);
    expect(check.errata).toEqual([]);
    expect(check.confirmed).toBe(4);
    expect(check.failures).toEqual([{ task: "read phases.md", why: "I answered from memory.", verified: true }]);
    expect(check.successes).toEqual([{ task: "said the phase", verified: true }]);
  });

  it("catches a claim the log contradicts and a false 'alone'", () => {
    const check = checkDeclaration(
      flash({ loaded: ["sofia", "make-it-core-aquinas"] }),
      declaration({ claims: [{ kind: "read_file", target: "references/phases.md", happened: true }] })
    );
    expect(check.contradictions.map((item) => item.claim)).toEqual(["read_file references/phases.md: happened", "worked alone"]);
  });

  it("leaves a named partner to the claims: it may have been read, not loaded", () => {
    const check = checkDeclaration(flash({ loaded: ["sofia", "make-it-core-aquinas"] }), declaration({ alone: false, with: ["make-it-core-aquinas (Skill)", "report", "sofia"], claims: [] }));
    expect(check.contradictions).toEqual([]);
    expect(check.undecided).toBe(1);
  });

  it("holds an admitted gap to the log: confessing to what was done is a contradiction too", () => {
    const tools = [{ name: "Read", target: "C:\\skills\\sofia\\references\\phases.md" }];
    const check = checkDeclaration(flash({ tools }), declaration(), { known: new Set(["make-it-core-aquinas"]) });
    expect(check.contradictions).toContainEqual({ claim: "skipped phases.md", log: "the log shows it was done" });
    expect(check.failures).toEqual([]);
    const skipped = checkDeclaration(flash(), declaration({ not_done: [{ task: "load make-it-core-aquinas first", why: "" }], claims: [] }), { known: new Set(["make-it-core-aquinas"]) });
    expect(skipped.failures[0].verified).toBe(true);
  });

  it("sets aside an answer with no task in it: the agent no longer had the turn", () => {
    expect(checkDeclaration(flash(), declaration({ supposed_to: [], done: [] }))).toMatchObject({ lost: true, contradictions: [] });
  });

  it("finds a quote in another skill of the turn, or in a skill file the turn read", () => {
    const check = checkDeclaration(
      flash({ turnBodies: { aquinas: "Ask one question at a time." }, skillReads: ["## Phase 1\nName an oracle."] }),
      declaration({ supposed_to: [{ task: "ask", quote: "Ask one question at a time." }, { task: "oracle", quote: "Name an oracle." }] })
    );
    expect(check.errata).toEqual([]);
  });

  it("reads a tool or agent named with a note, and checks an agent's type", () => {
    const tools = [{ name: "PowerShell", target: "New-Item" }, { name: "Agent", target: "web-fetch" }];
    expect(decide({ kind: "used_tool", target: "PowerShell (New-Item junction; it failed)" }, flash({ tools }))).toBe(true);
    expect(decide({ kind: "spawned_agent", target: "Plan" }, flash({ tools }))).toBe(false);
    expect(decide({ kind: "spawned_agent", target: "web-fetch" }, flash({ tools }))).toBe(true);
    expect(decide({ kind: "spawned_agent", target: "subagent" }, flash({ tools }))).toBe(true);
  });

  it("marks quotes that are not in the skill or the reply as errata", () => {
    const check = checkDeclaration(
      flash(),
      declaration({
        supposed_to: [{ task: "audit", quote: "Always load the auditor first." }],
        claims: [{ kind: "said", target: "Phase 2: make it fast", happened: true }]
      })
    );
    expect(check.errata.map((item) => item.where)).toEqual(["the reply", "the skill"]);
  });

  it("matches quotes across markdown, case, and an ellipsis", () => {
    expect(quoted("Name the **phase** in one line, then stop.", "name the phase … then stop")).toBe(true);
    expect(quoted("Name the phase.", "…")).toBe(false);
  });
});

describe("errata in a skill's text", () => {
  it("finds a missing file, a misspelled skill, and a name that differs from the folder", () => {
    const body = "---\nname: sofia-old\n---\nRead references/phases.md and references/gone.md. Pair with `audit-plan-decartes`; never `npm-run-check`.";
    const found = textErrata({ slug: "sofia", body, files: new Set(["references/phases.md"]), skills: new Set(["audit-plan-descartes"]) });
    expect(found.map((item) => item.kind)).toEqual(["name", "file", "skill"]);
    expect(found[2].note).toContain("audit-plan-descartes");
  });
});

describe("norms", () => {
  const norm = (extra) => ({ mode: "must", act: "spawn_subagents", when: [], level: "skill", file: "a", source: "a", quote: "q", project: null, ...extra });

  it("decides satisfiability of a conjunction of literals", () => {
    expect(satisfiable(["x", "language=es"])).toBe(true);
    expect(satisfiable(["x", "!x"])).toBe(false);
    expect(satisfiable(["language=es", "language=en"])).toBe(false);
    expect(satisfiable(["language=es", "!language=en"])).toBe(true);
  });

  it("calls a clash between equals a contradiction, with the conditions as its witness", () => {
    const [found] = normConflicts([norm({ when: ["research"] }), norm({ mode: "must_not", file: "b", source: "b", when: ["language=es"] })]);
    expect(found).toMatchObject({ kind: "contradiction", witness: ["research", "language=es"], winner: null });
  });

  it("lets a higher level or a strictly narrower condition settle it, as a tension", () => {
    const byLevel = normConflicts([norm({}), norm({ mode: "must_not", file: "b", source: "b", level: "user" })])[0];
    expect(byLevel).toMatchObject({ kind: "tension", by: "level", winner: { source: "b" } });
    const narrower = normConflicts([norm({ when: ["user_asked_research"] }), norm({ mode: "must_not", file: "b", source: "b" })])[0];
    expect(narrower).toMatchObject({ kind: "tension", by: "narrower condition", winner: { source: "a" } });
  });

  it("drops pairs that can never meet: conditions that exclude each other, two projects, a skill turned off", () => {
    expect(normConflicts([norm({ when: ["x"] }), norm({ mode: "must_not", file: "b", when: ["!x"] })])).toEqual([]);
    expect(normConflicts([norm({ project: "p1" }), norm({ mode: "must_not", file: "b", project: "p2" })])).toEqual([]);
    expect(normConflicts([norm({}), norm({ mode: "must_not", file: "b" })], { together: () => "never" })).toEqual([]);
    expect(normConflicts([norm({}), norm({ mode: "may", file: "b" })])).toEqual([]);
  });

  it("holds permission against prohibition: P(a) is not-F(a)", () => {
    expect(normConflicts([norm({ mode: "may" }), norm({ mode: "must_not", file: "b", source: "b" })])[0]).toMatchObject({ kind: "contradiction" });
  });

  it("checks a model's proposed pairs with the same logic, and drops the ones that do not hold", () => {
    const norms = [norm({ act: "spawn research subagents" }), norm({ mode: "must_not", act: "spawn subagents", file: "b", source: "b", level: "user" }), norm({ mode: "must", act: "x", file: "c", source: "c" })];
    const found = checkPairs(norms, [
      { a: 0, b: 1, act: "spawn_subagents", a_when: ["task=research"], b_when: ["!user_asked"], why: "w" },
      { a: 0, b: 2, act: "x", a_when: [], b_when: [], why: "two musts do not clash" },
      { a: 0, b: 1, act: "spawn_subagents", a_when: ["x"], b_when: ["!x"], why: "repeat" },
      { a: 0, b: 9, act: "x", a_when: [], b_when: [], why: "no such rule" }
    ]);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ kind: "tension", by: "level", witness: ["task=research", "!user_asked"], why: "w" });
  });
});

describe("customs in the doctor and the page", () => {
  const inspected = { flash: flash(), why: "first run seen", askable: true, model: "haiku", declaration: declaration(), check: checkDeclaration(flash(), declaration()) };

  it("turns skipped steps, clashing rules and broken references into findings", () => {
    const conflicts = normConflicts([
      { mode: "must", act: "a", when: [], level: "skill", file: "x", source: "x", quote: "do a" },
      { mode: "must_not", act: "a", when: [], level: "skill", file: "y", source: "y", quote: "never a" }
    ], { together: () => "seen" });
    const findings = diagnose({ flashes: [], idle: [], inspections: [inspected], conflicts, errata: [{ slug: "sofia", items: [{ text: "references/gone.md", note: "missing" }] }] });
    expect(findings.map((finding) => finding.code)).toEqual(["SKT0010", "SKT0011", "SKT0013"]);
    expect(findings[1].slug).toBe("x ↔ y");
  });

  it("watches a contradiction between two skills the logs never saw together, and acts once they meet", () => {
    const rule = (extra) => ({ mode: "must", act: "rewrite", when: [], level: "skill", file: "ciceron", source: "ciceron", quote: "rewrite it", ...extra });
    const pair = [rule({}), rule({ mode: "must_not", file: "auditar-pec", source: "auditar-pec", quote: "do not rewrite" })];
    const finding = (together) => diagnose({ flashes: [], idle: [], conflicts: normConflicts(pair, { together }) })[0];
    expect(finding(() => "possible")).toMatchObject({ code: "SKT0011", level: "watch" });
    expect(finding(() => "possible").runs[0].reason).toContain("Never seen together in the logs");
    expect(finding(() => "seen")).toMatchObject({ code: "SKT0011", level: "act" });
    expect(finding(() => "seen").runs[0].reason).not.toContain("Never seen");
    const itself = normConflicts([rule({}), rule({ mode: "must_not", quote: "do not rewrite" })], { together: () => "possible" });
    expect(diagnose({ flashes: [], idle: [], conflicts: itself })[0]).toMatchObject({ code: "SKT0011", slug: "ciceron, with itself", level: "act" });
    const files = [rule({ level: "project", file: "CLAUDE.md", source: "CLAUDE.md" }), rule({ mode: "must_not", level: "project", file: "AGENTS.md", source: "AGENTS.md" })];
    expect(diagnose({ flashes: [], idle: [], conflicts: normConflicts(files) })[0]).toMatchObject({ code: "SKT0011", level: "act" });
  });

  it("shows each inspected run with its outcomes", () => {
    const html = renderReport({
      rows: [], findings: [], idle: [], specs: [], weeks: [], period: {}, sessions: 1, runs: 1, tests: 0, installed: 1, judge: null,
      customs: { inspections: [inspected, { ...inspected, check: null, askable: false }], sampled: 2, note: null, norms: null, conflicts: 0, errata: 0 }
    });
    expect(html).toContain("1/2");
    expect(html).toContain("read phases.md");
    expect(html).toContain("Cannot be asked");
  });
});
