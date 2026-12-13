import { describe, expect, it } from "vitest";

import { applyVerdict, codesFor, diagnose } from "./trace-doctor.mjs";
import { judgeAll, judgeKey, judgePrompt } from "./trace-judge.mjs";
import { renderReport, runsPerWeek } from "./trace-report.mjs";

const flash = (extra = {}) => ({
  slug: "boil",
  how: "model",
  at: "2026-12-10T10:00:00Z",
  session: "/logs/abc12345-0000.jsonl",
  prompt: "plan the port",
  onDisk: true,
  lands: [{ pattern: "budget", hit: false }],
  with: [{ skill: "audit", hit: true }],
  kickedBack: false,
  steers: [],
  nextPrompt: null,
  reply: "We go step by step.",
  body: "Base directory for this skill: /x/boil\nState the budget.",
  ...extra
});

describe("codesFor", () => {
  it("counts an unjudged miss as the skill's", () => {
    expect(codesFor(flash(), null)).toEqual(["SKT0003"]);
  });

  it("blames the tracer when the reply did it in other words", () => {
    expect(codesFor(flash(), { verdict: "other-words" })).toEqual(["SKT0007"]);
  });

  it("drops a run that never reached the work", () => {
    expect(codesFor(flash(), { verdict: "unfinished" })).toEqual([]);
    expect(codesFor(flash({ kickedBack: true, lands: [] }), { verdict: "correction-elsewhere" })).toEqual([]);
  });

  it("flags a skill that loaded on the wrong prompt", () => {
    expect(codesFor(flash(), { verdict: "wrong-skill" })).toEqual(["SKT0006"]);
  });
});

describe("applyVerdict", () => {
  it("counts words said another way as landed, and drops unfinished runs from the checks", () => {
    expect(applyVerdict(flash(), { verdict: "other-words" }).lands).toEqual([{ pattern: "budget", hit: true }]);
    expect(applyVerdict(flash({ kickedBack: true }), { verdict: "unfinished" })).toMatchObject({ lands: [], with: [], kickedBack: false });
    expect(applyVerdict(flash(), null)).toEqual(flash());
  });
});

describe("diagnose", () => {
  it("groups runs per code and skill, and keeps idle skills apart by visibility", () => {
    const findings = diagnose({
      flashes: [flash(), flash({ at: "2026-12-11T10:00:00Z" }), flash({ slug: "ok", lands: [{ pattern: "x", hit: true }] })],
      idle: [
        { slug: "quiet", shown: "on" },
        { slug: "hidden", shown: "name-only" }
      ],
      verdictOf: (run) => (run.at.startsWith("2026-12-11") ? { verdict: "real", reason: "No budget anywhere.", fix: "Put the budget in the template." } : null)
    });
    expect(findings.map((finding) => [finding.code, finding.slug, finding.runs.length])).toEqual([
      ["SKT0001", "quiet", 0],
      ["SKT0003", "boil", 2],
      ["SKT0002", "hidden", 0]
    ]);
    const boil = findings.find((finding) => finding.slug === "boil");
    expect(boil.fix).toBe("Put the budget in the template.");
    expect(boil.runs.map((run) => run.judged)).toEqual([false, true]);
  });
});

describe("judge", () => {
  it("judges each flagged run once and keeps failures visible", async () => {
    const cache = {};
    const prompts = [];
    const run = async (prompt) => {
      prompts.push(prompt);
      if (prompts.length === 2) throw new Error("timeout");
      return { verdict: "real", reason: "r", fix: "f" };
    };
    const flagged = [flash({ misses: ["did not land: /budget/"] }), flash({ at: "2026-12-12T10:00:00Z", misses: ["did not land: /budget/"] })];
    const first = await judgeAll(flagged, { cache, run });
    expect(first).toMatchObject({ judged: 1, failures: [{ key: judgeKey(flagged[1]), error: "timeout" }] });
    const second = await judgeAll(flagged, { cache, run });
    expect(second.judged).toBe(1);
    expect(prompts).toHaveLength(3);
  });

  it("shows the judge the skill as loaded, the prompt and the reply", () => {
    const prompt = judgePrompt(flash(), ["did not land: /budget/"]);
    expect(prompt).toContain("State the budget.");
    expect(prompt).toContain("plan the port");
    expect(prompt).toContain("We go step by step.");
  });
});

describe("report", () => {
  it("keeps empty weeks on the axis", () => {
    const weeks = runsPerWeek([flash({ at: "2026-11-03T10:00:00Z" }), flash({ at: "2026-11-18T10:00:00Z" })]);
    expect(weeks.map((week) => [week.start.slice(0, 10), week.runs])).toEqual([
      ["2026-11-02", 1],
      ["2026-11-09", 0],
      ["2026-11-16", 1]
    ]);
  });

  it("renders a page that escapes what the logs say", () => {
    const html = renderReport({
      machine: "box",
      generatedAt: "2026-12-13T10:00:00Z",
      period: { from: "2026-11-03T10:00:00Z", to: "2026-12-13T10:00:00Z" },
      runs: 1,
      sessions: 1,
      tests: 0,
      installed: 2,
      rows: [{ slug: "boil", fired: 1, how: { slash: 0, model: 1, read: 0 }, last: "2026-12-10", landsChecked: 1, landed: 0, withChecked: 0, withHit: 0, onDisk: true }],
      idle: [],
      findings: diagnose({ flashes: [flash({ prompt: "<script>x</script>" })], idle: [] }),
      specs: ["boil"],
      weeks: [],
      judge: null
    });
    expect(html).toContain("SKT0003");
    expect(html).not.toContain("<script>x</script>");
    expect(html).not.toContain("100vh");
  });
});
