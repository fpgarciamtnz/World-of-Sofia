import { describe, expect, it } from "vitest";

import { flashTurn, fromScratchFolder, looksLikeCorrection, misses, parseClaudeSession, parseCodexSession, summarize } from "./tracers.mjs";

const lines = (...records) => records.map((record) => JSON.stringify(record));
const user = (content, extra = {}) => ({ type: "user", timestamp: "2026-12-13T10:00:00Z", message: { role: "user", content }, ...extra });
const assistant = (content, stop = null) => ({ type: "assistant", message: { role: "assistant", content, stop_reason: stop } });
const text = (value) => ({ type: "text", text: value });
const skillBody = (slug) => text(`Base directory for this skill: /home/someone/.claude/skills/${slug}\n\n# ${slug}`);

describe("parseClaudeSession", () => {
  it("reads a slash skill whose typed words and skill body share one record", () => {
    const turns = parseClaudeSession(
      lines(
        user("<command-message>boil</command-message>\n<command-name>/boil</command-name>"),
        user([text("make tracers"), skillBody("boil")]),
        assistant([{ type: "tool_use", name: "Skill", input: { skill: "audit" } }], "tool_use"),
        user([skillBody("audit")], { isMeta: true }),
        assistant([text("The oracle and the budget.")], "end_turn")
      )
    );
    expect(turns).toHaveLength(1);
    expect(turns[0].prompt).toContain("make tracers");
    expect(turns[0].prompt).not.toContain("Base directory");
    expect(turns[0].invocations).toEqual([
      { slug: "boil", how: "slash" },
      { slug: "audit", how: "model" }
    ]);
  });

  it("keeps typed words that arrive as a hidden record after the command", () => {
    const turns = parseClaudeSession(
      lines(
        user("<command-name>/boil</command-name>"),
        user([text("back to the guide")], { isMeta: true }),
        user([skillBody("boil")], { isMeta: true })
      )
    );
    expect(turns[0].prompt).toContain("back to the guide");
    expect(turns[0].invocations).toEqual([{ slug: "boil", how: "slash" }]);
  });

  it("counts what the turn wrote to files as output", () => {
    const [turn] = parseClaudeSession(
      lines(
        user("plan it"),
        user([skillBody("boil")], { isMeta: true }),
        assistant([{ type: "tool_use", name: "Write", input: { content: "Oracle: the tests." } }], "tool_use"),
        assistant([text("Published.")], "end_turn")
      )
    );
    expect(turn.text.join("\n")).toContain("Oracle: the tests.");
  });

  it("keeps a prompt sent mid-run in the same turn as a steer", () => {
    const turns = parseClaudeSession(
      lines(
        user("audit the letter"),
        user([skillBody("pec")], { isMeta: true }),
        assistant([{ type: "tool_use", name: "Bash", input: {} }], "tool_use"),
        user("no, the other letter"),
        assistant([text("Conceptos revisados")], "end_turn"),
        user("thanks")
      )
    );
    expect(turns.map((turn) => turn.prompt)).toEqual(["audit the letter", "thanks"]);
    expect(turns[0].steers).toEqual(["no, the other letter"]);
    expect(turns[0].text.join("")).toContain("Conceptos revisados");
  });

  it("starts a fresh turn after an interruption", () => {
    const turns = parseClaudeSession(
      lines(
        user("first"),
        assistant([{ type: "tool_use", name: "Bash", input: {} }], "tool_use"),
        user("[Request interrupted by user]"),
        user("second")
      )
    );
    expect(turns.map((turn) => turn.prompt)).toEqual(["first", "second"]);
  });

  it("keeps each tool call and what a skill file read returned, for customs", () => {
    const [turn] = parseClaudeSession(
      lines(
        user([text("plan it"), skillBody("sofia")]),
        assistant([{ type: "tool_use", id: "r1", name: "Read", input: { file_path: "C:\\x\\skills\\sofia\\references\\phases.md" } }], "tool_use"),
        user([{ type: "tool_result", tool_use_id: "r1", content: [text("## Phase 1\nName an oracle.")] }]),
        assistant([{ type: "tool_use", id: "b1", name: "Bash", input: { command: "ls" } }], "tool_use"),
        assistant([text("Phase 1.")], "end_turn")
      )
    );
    expect(turn.tools.map((tool) => tool.name)).toEqual(["Read", "Bash"]);
    expect(turn.skillReads).toEqual(["## Phase 1\nName an oracle."]);
  });

  it("counts a skill only when a block opens with its folder line, not when a message quotes it", () => {
    const [turn] = parseClaudeSession(lines(user([text('the summary says "Base directory for this skill: ..." here')])));
    expect(turn.invocations).toEqual([]);
  });

  it("marks the turns a later compaction summarized away, and does not take the summary for a prompt", () => {
    const turns = parseClaudeSession(
      lines(
        user([text("first"), skillBody("sofia")]),
        assistant([text("done")], "end_turn"),
        { type: "system", subtype: "compact_boundary" },
        user([text("This session is being continued from a previous conversation.")], { isCompactSummary: true }),
        user([text("second")])
      )
    );
    expect(turns.map((turn) => [turn.prompt, Boolean(turn.compactedAfter)])).toEqual([
      ["first", true],
      ["second", false]
    ]);
  });

  it("falls back to the command name for an older log that has no skill body", () => {
    const turns = parseClaudeSession(lines(user("<command-name>/sofia</command-name>")), new Set(["sofia"]));
    expect(turns[0].invocations).toEqual([{ slug: "sofia", how: "slash" }]);
  });
});

describe("parseCodexSession", () => {
  const item = (payload) => ({ type: "response_item", timestamp: "2026-12-13T10:00:00Z", payload });

  it("counts reading a SKILL.md as a run and skips injected context", () => {
    const turns = parseCodexSession(
      lines(
        item({ type: "message", role: "user", content: [{ type: "input_text", text: "<environment_context>x</environment_context>" }] }),
        item({ type: "message", role: "user", content: [{ type: "input_text", text: "test the page" }] }),
        item({ type: "function_call", arguments: '{"cmd":"cat ~/.codex/skills/vitest/SKILL.md"}' }),
        item({ type: "message", role: "assistant", content: [{ type: "output_text", text: "Done." }] })
      )
    );
    expect(turns).toHaveLength(1);
    expect(turns[0].invocations).toEqual([{ slug: "vitest", how: "read" }]);
    expect(turns[0].text).toEqual(["Done."]);
  });
});

describe("flashes", () => {
  const turn = {
    prompt: "go",
    at: "2026-12-13T10:00:00Z",
    invocations: [{ slug: "boil", how: "slash" }],
    text: ["The oracle passed."],
    steers: [],
    nextPrompt: "no, that's not what I asked"
  };
  const specs = { boil: { lands: ["oracle", "budget|presupuesto"], with: ["audit"] } };

  it("reports every tracer that missed", () => {
    const [flash] = flashTurn(turn, specs, new Set(["boil"]));
    expect(misses(flash)).toEqual([
      "did not land: /budget|presupuesto/",
      "ran without audit",
      "a steer or the next prompt reads as a correction"
    ]);
  });

  it("holds a run only to what its own version of the skill asked", () => {
    const old = { ...turn, nextPrompt: null, bodies: { boil: "Base directory for this skill: /x/boil\n\nFind the oracle. Ask audit." } };
    const [flash] = flashTurn(old, specs, new Set(["boil"]));
    expect(flash.unasked).toEqual(["/budget|presupuesto/"]);
    expect(misses(flash)).toEqual(["ran without audit"]);
  });

  it("checks no words in a turn that left no reply", () => {
    const [flash] = flashTurn({ ...turn, text: [], nextPrompt: null }, specs, new Set(["boil"]));
    expect(flash.noReply).toBe(true);
    expect(misses(flash)).toEqual(["ran without audit"]);
  });

  it("keeps the loaded skill text with its turn", () => {
    const [parsed] = parseClaudeSession(lines(user("plan it"), user([skillBody("boil")], { isMeta: true })));
    expect(parsed.bodies.boil).toContain("# boil");
  });

  it("summarizes per skill", () => {
    const flashes = flashTurn(turn, specs, new Set(["boil"]));
    const [row] = summarize(flashes);
    expect(row).toMatchObject({ slug: "boil", fired: 1, landed: 0, landsChecked: 1, withHit: 0, withChecked: 1, kickedBack: 1 });
  });

  it("tells an agent's scratch-folder test from the user's own project", () => {
    expect(fromScratchFolder("C:\\Users\\a\\AppData\\Local\\Temp\\claude\\x\\scratchpad\\trigger-project")).toBe(true);
    expect(fromScratchFolder("/tmp/claude-1000/x/scratchpad")).toBe(true);
    expect(fromScratchFolder("C:\\Users\\a\\Contacts\\World-of-Sofia")).toBe(false);
    expect(fromScratchFolder("/home/a/projects/temperature")).toBe(false);
  });

  it("reads a correction only at the start of a prompt", () => {
    expect(looksLikeCorrection("No es eso")).toBe(true);
    expect(looksLikeCorrection("That's not it")).toBe(true);
    expect(looksLikeCorrection("Notice the header")).toBe(false);
    expect(looksLikeCorrection("we have no tests")).toBe(false);
  });
});
