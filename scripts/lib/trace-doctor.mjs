// Turns tracer flashes into findings, the way Vite Doctor reports: each has a
// code, the skill, why it matters, the fix, and the runs behind it. A model's
// verdict on a miss, when there is one, decides whether the miss is the skill's,
// the tracer's, or nobody's.

export const codes = {
  SKT0001: { title: "Never loads", level: "act", target: "description" },
  SKT0002: { title: "Hidden and unused", level: "watch", target: "settings" },
  SKT0003: { title: "Reply misses what the skill asks", level: "act", target: "skill" },
  SKT0004: { title: "Ran without its partner", level: "act", target: "skill" },
  SKT0005: { title: "Corrected right after", level: "watch", target: "skill" },
  SKT0006: { title: "Loads on prompts it is not for", level: "act", target: "description" },
  SKT0007: { title: "Tracer spec too narrow", level: "watch", target: "tracer" }
};

const defaults = {
  SKT0001: {
    why: "It is shown to the model but no prompt in this period loaded it: either its description misses the prompts it is for, or that need never came up.",
    fix: "Run a trigger test with prompts it should answer. If it loads, the need never came up; if not, rewrite the description's trigger words."
  },
  SKT0002: {
    why: "skillOverrides hides it from the model, and nobody called it by name in this period.",
    fix: "Decide whether it is worth keeping installed; its silence is a setting, not a broken trigger."
  },
  SKT0003: {
    why: "The skill asks for this in its output, and the reply does not have it, even in other words.",
    fix: "Make the step harder to skip in SKILL.md, for example by putting it in the output template."
  },
  SKT0004: {
    why: "The skill relies on another one, and that one did not run in the same turn.",
    fix: "Name the partner where the step that needs it is, not only in a list."
  },
  SKT0005: {
    why: "The user's next words opened like a correction.",
    fix: "Read the turn: if the correction is about this skill's work, add the missed case to the skill."
  },
  SKT0006: {
    why: "It loaded on a prompt it is not meant for, which costs context and can steer the work.",
    fix: "Narrow the description: say what it is not for, or drop the trigger word the prompt matched."
  },
  SKT0007: {
    why: "The reply did what the skill asks, in other words or another language, and the tracer's phrases missed it.",
    fix: "Widen the phrases under tracers.lands in skill.meta.json."
  }
};

export const verdicts = ["real", "other-words", "wrong-skill", "unfinished", "correction-elsewhere"];

function evidence(flash, verdict) {
  return {
    at: flash.at,
    session: flash.session,
    prompt: (flash.prompt ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160),
    reason: verdict?.reason ?? null,
    fix: verdict?.fix || null,
    judged: Boolean(verdict)
  };
}

// The codes one miss raises. Without a verdict every miss counts as the skill's,
// marked unjudged, so nothing is hidden by a missing judge.
export function codesFor(flash, verdict) {
  const kind = verdict?.verdict ?? "real";
  if (kind === "unfinished" || kind === "correction-elsewhere") return [];
  if (kind === "wrong-skill") return ["SKT0006"];
  const found = [];
  const landMissed = flash.lands.some((land) => !land.hit);
  if (landMissed) found.push(kind === "other-words" ? "SKT0007" : "SKT0003");
  if (flash.with.some((other) => !other.hit)) found.push("SKT0004");
  if (flash.kickedBack && kind !== "other-words") found.push("SKT0005");
  return found;
}

// A run as the counts should see it once a model has read it: words said another
// way count as landed, a turn that never reached the work is not checked, and a
// correction about something else is not a kickback.
export function applyVerdict(flash, verdict) {
  switch (verdict?.verdict) {
    case "other-words":
      return { ...flash, lands: flash.lands.map((land) => ({ ...land, hit: true })) };
    case "unfinished":
      return { ...flash, lands: [], with: [], kickedBack: false };
    case "correction-elsewhere":
      return { ...flash, kickedBack: false };
    default:
      return flash;
  }
}

export function diagnose({ flashes, idle, verdictOf = () => null }) {
  const grouped = new Map();
  const add = (code, slug, item) => {
    const key = `${code}\0${slug}`;
    const finding = grouped.get(key) ?? { code, slug, ...codes[code], ...defaults[code], runs: [] };
    if (item) finding.runs.push(item);
    grouped.set(key, finding);
  };

  for (const flash of flashes) {
    const verdict = verdictOf(flash);
    for (const code of codesFor(flash, verdict)) add(code, flash.slug, evidence(flash, verdict));
  }
  for (const skill of idle) add(skill.shown === "on" ? "SKT0001" : "SKT0002", skill.slug, null);

  const findings = [...grouped.values()];
  for (const finding of findings) {
    // A judge's own fix is more specific than the default; keep the latest.
    const judgedFix = finding.runs.map((run) => run.fix).filter(Boolean).pop();
    if (judgedFix) finding.fix = judgedFix;
  }
  const order = Object.keys(codes);
  return findings.sort(
    (a, b) =>
      (a.level === "act" ? 0 : 1) - (b.level === "act" ? 0 : 1) ||
      order.indexOf(a.code) - order.indexOf(b.code) ||
      b.runs.length - a.runs.length ||
      a.slug.localeCompare(b.slug)
  );
}
