import { loadSkillsData } from "./lib/skills.mjs";

const requiredTraceFields = [
  "trigger evidence",
  "instructions applied",
  "resources/tools used",
  "observed evidence gathered",
  "decision impact",
  "skipped steps",
  "confidence gaps"
];

function includesText(content, text) {
  return content.toLowerCase().includes(text.toLowerCase());
}

function fail(message) {
  throw new Error(message);
}

const skillsData = await loadSkillsData();
const tracedSkills = skillsData.skills.filter((skill) => skill.developerTrace);

for (const skill of tracedSkills) {
  const trace = skill.developerTrace;

  if (trace.mode !== "opt-in") {
    fail(`Skill "${skill.slug}" developerTrace.mode must be "opt-in".`);
  }

  if (!trace.surfaces.includes("response")) {
    fail(`Skill "${skill.slug}" developerTrace.surfaces must include "response".`);
  }

  if (!skill.references.includes(trace.contract)) {
    fail(`Skill "${skill.slug}" developerTrace.contract must be registered in references.`);
  }

  const contract = skill.referencesContent.find((reference) => reference.path === trace.contract);
  if (!contract) {
    fail(`Skill "${skill.slug}" developerTrace.contract is missing: ${trace.contract}`);
  }

  for (const trigger of trace.triggers) {
    if (!includesText(skill.skillMarkdown, trigger)) {
      fail(`Skill "${skill.slug}" is missing trace trigger in SKILL.md: ${trigger}`);
    }
  }

  if (!includesText(skill.skillMarkdown, "Skill Impact Trace")) {
    fail(`Skill "${skill.slug}" must name the "Skill Impact Trace" response section.`);
  }

  for (const field of requiredTraceFields) {
    if (!includesText(contract.content, field)) {
      fail(`Skill "${skill.slug}" trace contract is missing required field: ${field}`);
    }
  }
}

// Tracer bullets: each phrase must compile, and a paired skill must exist and
// already be named in SKILL.md, since a specialist names another only for a
// pairing it relies on (docs/adr/0004-few-coordinated-skills.md).
const slugs = new Set(skillsData.skills.map((skill) => skill.slug));
const tracedBySpec = skillsData.skills.filter((skill) => skill.tracers);

for (const skill of tracedBySpec) {
  for (const pattern of skill.tracers.lands ?? []) {
    try {
      new RegExp(pattern, "i");
    } catch (error) {
      fail(`Skill "${skill.slug}" tracers.lands has an invalid pattern /${pattern}/: ${error.message}`);
    }
  }
  for (const other of skill.tracers.with ?? []) {
    if (!slugs.has(other)) fail(`Skill "${skill.slug}" tracers.with names an unknown skill: ${other}`);
    if (!skill.skillMarkdown.includes(other)) {
      fail(`Skill "${skill.slug}" tracers.with names "${other}", which its SKILL.md never names.`);
    }
  }
}

console.warn(`Validated tracer specs for ${tracedBySpec.length} skill(s).`);
console.warn(`Validated developer trace contracts for ${tracedSkills.length} skill(s).`);
