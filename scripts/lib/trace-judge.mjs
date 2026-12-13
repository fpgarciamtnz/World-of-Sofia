// A model reads each flagged run the way a person would, so a miss needs no manual
// check: was it the skill's fault, did the reply do it in other words, should the
// skill not have loaded, or did the turn never get to the work? Verdicts are cached
// by run, so each run is judged once.

import { basename } from "node:path";

import { verdicts } from "./trace-doctor.mjs";

export const verdictSchema = {
  type: "object",
  properties: {
    verdict: { type: "string", enum: verdicts },
    reason: { type: "string" },
    fix: { type: "string" }
  },
  required: ["verdict", "reason", "fix"],
  additionalProperties: false
};

export function judgeKey(flash) {
  return `${basename(flash.session ?? "")}|${flash.at}|${flash.slug}`;
}

function clip(text, head, tail = 0) {
  const value = text ?? "";
  if (value.length <= head + tail) return value;
  return `${value.slice(0, head)}\n[… ${value.length - head - tail} characters cut …]\n${tail ? value.slice(-tail) : ""}`;
}

export function judgePrompt(flash, flagged) {
  return `You review one run of an agent skill. A cheap automatic check flagged it; decide whether the flag is right.

The check flagged:
${flagged.map((reason) => `- ${reason}`).join("\n")}

Pick one verdict:
- real: the skill asks for this, and the reply does not do it, even in other words or another language.
- other-words: the reply does what the skill asks, but in words the check did not look for.
- wrong-skill: the skill should not have loaded for this prompt at all.
- unfinished: the turn stopped before the work, or the reply is not the work the skill is for, so there is nothing to judge.
- correction-elsewhere: the flag is only a correction, and the user's correction is about something other than this skill's work.

reason: one plain sentence a person can check against the run.
fix: one sentence naming what to change in the skill's SKILL.md, its description, or its tracer phrases; empty when nothing should change.

<skill name="${flash.slug}">
${clip(flash.body ?? "(the log kept no skill text)", 7000)}
</skill>

<user-prompt>
${clip(flash.prompt, 2000)}
</user-prompt>

<reply-and-files-written>
${clip(flash.reply, 3000, 6000)}
</reply-and-files-written>

<user-next-words>
${clip([...(flash.steers ?? []), flash.nextPrompt ?? ""].join("\n"), 600)}
</user-next-words>`;
}

// run(prompt) returns { verdict, reason, fix } or throws. Failures are reported,
// not hidden: the run stays unjudged and counts as the skill's.
export async function judgeAll(flagged, { cache, run, onProgress = () => {} }) {
  const failures = [];
  let judged = 0;
  for (const flash of flagged) {
    const key = judgeKey(flash);
    if (cache[key]) continue;
    try {
      const verdict = await run(judgePrompt(flash, flash.misses));
      if (!verdicts.includes(verdict?.verdict)) throw new Error(`unknown verdict ${JSON.stringify(verdict?.verdict)}`);
      cache[key] = { ...verdict, judgedAt: new Date().toISOString() };
      judged += 1;
      onProgress(flash, cache[key]);
    } catch (error) {
      failures.push({ key, error: String(error?.message ?? error) });
    }
  }
  return { judged, failures };
}
