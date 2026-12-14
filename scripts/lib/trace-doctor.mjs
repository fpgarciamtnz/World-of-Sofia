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
  SKT0007: { title: "Tracer spec too narrow", level: "watch", target: "tracer" },
  SKT0008: { title: "Says what the log does not show", level: "act", target: "skill" },
  SKT0009: { title: "Misquotes its own skill", level: "watch", target: "skill" },
  SKT0010: { title: "Admits skipping a step", level: "act", target: "skill" },
  SKT0011: { title: "Two rules cannot both be followed", level: "act", target: "instructions" },
  SKT0012: { title: "Rules pull apart; precedence decides", level: "watch", target: "instructions" },
  SKT0013: { title: "Points to something that is not there", level: "act", target: "skill" }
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
  },
  SKT0008: {
    why: "Asked at customs about its run, the agent said something the log contradicts: what it loaded, read, called, or whether it worked alone.",
    fix: "Make the step leave a trace in the log, such as a line in the reply, so the account can be checked instead of trusted."
  },
  SKT0009: {
    why: "The agent quoted the skill, or its own reply, with words that are not there: it remembers the text differently from what it says.",
    fix: "Find the step it misread and say it once, in plain words, where the work happens."
  },
  SKT0010: {
    why: "At customs the agent said the skill asked for this and it did not do it.",
    fix: "Put the step where it cannot be skipped, such as the output template or the reply's first line."
  },
  SKT0011: {
    why: "One rule requires what another forbids, both can apply at once, and neither level nor a narrower condition says which wins.",
    fix: "Change one rule so it says what it gives way to, or add the condition that keeps them apart."
  },
  SKT0012: {
    why: "One rule requires what another forbids; the agent can settle it by level or by the narrower condition, but the losing rule is dead text there.",
    fix: "Add the exception to the losing rule, so it says when it does not apply."
  },
  SKT0013: {
    why: "The skill names a file or a skill that does not exist, or a name one slip away from a real one.",
    fix: "Correct the name or the path."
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

// What customs found in one inspected run, as findings' evidence.
function customsEvidence({ flash, check }) {
  const base = { at: flash.at, session: flash.session, prompt: evidence(flash).prompt, judged: true, fix: null };
  return {
    SKT0008: check.contradictions.map((item) => ({ ...base, reason: `Said "${item.claim}"; ${item.log}.` })),
    SKT0009: check.errata.map((item) => ({ ...base, reason: `Quoted ${item.where}: "${item.quote}", which is not there.` })),
    SKT0010: check.failures.map((item) => ({ ...base, reason: `Skipped${item.verified ? " (the log agrees)" : ""}: ${item.task}. ${item.why}` }))
  };
}

const quoteOf = (norm) => `${norm.source}: "${norm.quote}"`;

export function diagnose({ flashes, idle, verdictOf = () => null, inspections = [], conflicts = [], errata = [] }) {
  const grouped = new Map();
  const add = (code, slug, item) => {
    const key = `${code}\0${slug}`;
    const finding = grouped.get(key) ?? { code, slug, ...codes[code], ...defaults[code], runs: [] };
    if (item) finding.runs.push(item);
    grouped.set(key, finding);
    return finding;
  };

  for (const flash of flashes) {
    const verdict = verdictOf(flash);
    for (const code of codesFor(flash, verdict)) add(code, flash.slug, evidence(flash, verdict));
  }
  for (const skill of idle) add(skill.shown === "on" ? "SKT0001" : "SKT0002", skill.slug, null);
  for (const inspection of inspections) {
    if (!inspection.check || inspection.check.lost) continue;
    for (const [code, items] of Object.entries(customsEvidence(inspection))) for (const item of items) add(code, inspection.flash.slug, item);
  }
  for (const conflict of conflicts) {
    const pair = conflict.a.source === conflict.b.source ? `${conflict.a.source}, with itself` : [conflict.a.source, conflict.b.source].sort().join(" ↔ ");
    const settled = conflict.winner ? ` ${conflict.winner.source} wins by ${conflict.by}.` : "";
    // Two skills that can load together but never have in the logs clash only on
    // paper: watched until the logs show them in one turn, then acted on again.
    const unmet = conflict.kind === "contradiction" && !conflict.seen && conflict.a.level === "skill" && conflict.b.level === "skill";
    const met = conflict.seen ? " The log shows them loaded together." : unmet ? " Never seen together in the logs, so it is watched until they are." : "";
    const finding = add(conflict.kind === "contradiction" ? "SKT0011" : "SKT0012", pair, {
      at: null,
      session: null,
      prompt: `${quoteOf(conflict.a)} ↔ ${quoteOf(conflict.b)}`,
      reason: `Both apply when: ${conflict.witness.length > 0 ? conflict.witness.join(", ") : "always"}.${met}${settled}`,
      judged: true,
      fix: null
    });
    if (unmet) finding.level = "watch";
  }
  for (const { slug, items } of errata) for (const item of items) add("SKT0013", slug, { at: null, session: null, prompt: item.text, reason: item.note, judged: true, fix: null });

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
