// One self-contained HTML page for a tracer run: headline numbers, the doctor's
// findings with their fixes, runs per skill and per week, the tracer specs, and
// the installed skills that never ran. No network, no build step.

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

const day = (iso) => (iso ?? "").slice(0, 10);
const shortDay = (iso) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
};
const sessionId = (path) => String(path ?? "").split(/[\\/]/).pop().slice(0, 8);

const series = [
  { key: "slash", label: "You typed it", css: "--series-1" },
  { key: "model", label: "The agent loaded it", css: "--series-2" },
  { key: "read", label: "Codex read its file", css: "--series-3" }
];

function tile(value, label, note = "") {
  return `<div class="tile"><div class="tile-value">${esc(value)}</div><div class="tile-label">${esc(label)}</div>${note ? `<div class="tile-note">${esc(note)}</div>` : ""}</div>`;
}

function skillBars(rows) {
  const top = rows.slice(0, 18);
  const rest = rows.slice(18);
  const max = Math.max(1, ...top.map((row) => row.fired));
  const bars = top
    .map((row) => {
      const segments = series
        .filter((item) => row.how[item.key] > 0)
        .map(
          (item) =>
            `<span class="seg" tabindex="0" style="width:${(row.how[item.key] / max) * 100}%;background:var(${item.css})" data-tip="${esc(`${row.slug} · ${item.label}: ${row.how[item.key]}`)}"></span>`
        )
        .join("");
      const name = row.onDisk === false ? `${row.slug} <span class="muted" title="no folder on this computer: built in, a plugin, or renamed since">(built in or renamed)</span>` : esc(row.slug);
      return `<div class="hrow"><div class="hname">${name}</div><div class="htrack">${segments}<span class="hval">${row.fired}</span></div></div>`;
    })
    .join("");
  const legend = series.map((item) => `<span class="key"><i style="background:var(${item.css})"></i>${esc(item.label)}</span>`).join("");
  const restNote = rest.length > 0 ? `<p class="muted small">${rest.length} more skills ran once or twice; all are in the table.</p>` : "";
  const table = `<details><summary>Table view</summary><table><thead><tr><th>Skill</th><th>Runs</th>${series.map((item) => `<th>${esc(item.label)}</th>`).join("")}<th>Last</th></tr></thead><tbody>${rows
    .map((row) => `<tr><td>${esc(row.slug)}</td><td class="num">${row.fired}</td>${series.map((item) => `<td class="num">${row.how[item.key]}</td>`).join("")}<td>${esc(day(row.last))}</td></tr>`)
    .join("")}</tbody></table></details>`;
  return `<div class="legend">${legend}</div><div class="hbars">${bars}</div>${restNote}${table}`;
}

function weekColumns(weeks) {
  if (weeks.length === 0) return `<p class="muted">No runs in this period.</p>`;
  const max = Math.max(1, ...weeks.map((week) => week.runs));
  const columns = weeks
    .map(
      (week) =>
        `<div class="col"><div class="colbar-wrap"><span class="colval">${week.runs}</span><div class="colbar" tabindex="0" style="height:${(week.runs / max) * 100}%" data-tip="${esc(`Week of ${shortDay(week.start)}: ${week.runs} runs, ${week.skills} skills`)}"></div></div><div class="collabel">${esc(shortDay(week.start))}</div></div>`
    )
    .join("");
  return `<div class="cols">${columns}</div>`;
}

function meter(hit, checked) {
  if (checked === 0) return `<span class="muted">–</span>`;
  const share = Math.round((hit / checked) * 100);
  return `<span class="ratio">${hit}/${checked}</span><span class="meter" role="img" aria-label="${share}%"><i style="width:${share}%"></i></span>`;
}

function specTable(rows, specs) {
  const checked = rows.filter((row) => specs.includes(row.slug));
  const silent = specs.filter((slug) => !rows.some((row) => row.slug === slug));
  return `<table><thead><tr><th>Skill</th><th>Runs</th><th>Reply had what it asks</th><th>Ran with its partner</th></tr></thead><tbody>${checked
    .map((row) => `<tr><td>${esc(row.slug)}</td><td class="num">${row.fired}</td><td>${meter(row.landed, row.landsChecked)}</td><td>${meter(row.withHit, row.withChecked)}</td></tr>`)
    .join("")}${silent.map((slug) => `<tr><td>${esc(slug)}</td><td class="num">0</td><td colspan="2" class="muted">never ran in this period</td></tr>`).join("")}</tbody></table>`;
}

const levelBadge = (level) =>
  level === "act"
    ? `<span class="badge act"><span aria-hidden="true">▲</span> Act</span>`
    : `<span class="badge watch"><span aria-hidden="true">●</span> Watch</span>`;

// A finding counts items (steps, claims, rule pairs) and the runs they came from.
function countLabel(finding) {
  const items = finding.runs.length;
  if (items === 0) return "";
  const runs = new Set(finding.runs.filter((run) => run.at).map((run) => `${run.session}|${run.at}`)).size;
  const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
  if (runs === 0) return plural(items, "item");
  return runs === items ? plural(runs, "run") : `${plural(items, "item")} in ${plural(runs, "run")}`;
}

function findingCard(finding) {
  const runs = finding.runs
    .map(
      (run) =>
        `<li>${run.at ? `<span class="muted">${esc(shortDay(run.at))} · ${esc(sessionId(run.session))}</span> ` : ""}“${esc(run.prompt)}”${run.reason ? `<br><span class="${run.judged ? "" : "muted"}">${esc(run.reason)}</span>` : run.judged ? "" : `<br><span class="muted">Not judged yet.</span>`}</li>`
    )
    .join("");
  return `<article class="finding ${finding.level}">
    <header>${levelBadge(finding.level)}<code>${esc(finding.code)}</code><strong>${esc(finding.slug)}</strong><span class="muted">${esc(finding.title)}</span>${finding.runs.length > 0 ? `<span class="count">${countLabel(finding)}</span>` : ""}</header>
    <p><span class="label">Why</span>${esc(finding.why)}</p>
    <p><span class="label">Fix</span>${esc(finding.fix)} <span class="muted small">(${esc(finding.target)})</span></p>
    ${runs ? `<details><summary>The runs</summary><ul>${runs}</ul></details>` : ""}
  </article>`;
}

const outcome = (count, icon, label, tone) =>
  `<span class="out ${count > 0 ? tone : "none"}"><span aria-hidden="true">${icon}</span> ${count} ${esc(label)}</span>`;

function customsRun({ flash, why, declaration, check, askable, compacted, model }) {
  const head = `<span class="muted">${esc(shortDay(flash.at))} · ${esc(sessionId(flash.session))}</span> <strong>${esc(flash.slug)}</strong> <span class="muted small">${esc(why)}</span>`;
  if (!check) {
    const reason = askable
      ? "Not asked yet: run with --inspect."
      : compacted
        ? "Cannot be asked: the session was summarized after this turn, so the agent no longer has it."
        : "Cannot be asked: a Codex run, a turn with no reply, or a project folder that is gone.";
    return `<li class="run">${head}<br><span class="muted">${reason}</span></li>`;
  }
  if (check.lost) {
    const next = { haiku: "Sonnet", sonnet: "Opus" }[model];
    return `<li class="run">${head}<br><span class="muted">Asked with ${esc(model)}, but the agent no longer had the turn: the session was summarized when it resumed. ${next ? `${next} asks on the next run.` : "No larger model is left to ask."}</span></li>`;
  }
  const verified = check.successes.filter((item) => item.verified).length;
  const items = [
    ...check.contradictions.map((item) => `<li><span class="out bad"><span aria-hidden="true">✕</span> Contradiction</span> said “${esc(item.claim)}”; ${esc(item.log)}.</li>`),
    ...check.errata.map((item) => `<li><span class="out warn"><span aria-hidden="true">≠</span> Errata</span> quoted ${esc(item.where)}: “${esc(item.quote)}”, which is not there.</li>`),
    ...check.failures.map((item) => `<li><span class="out bad"><span aria-hidden="true">▲</span> Skipped${item.verified ? ", the log agrees" : ""}</span> ${esc(item.task)}. <span class="muted">${esc(item.why)}</span></li>`),
    ...check.successes.map((item) => `<li><span class="out ${item.verified ? "good" : "none"}"><span aria-hidden="true">${item.verified ? "✓" : "?"}</span> ${item.verified ? "Done, shown in the log" : "Done, not shown"}</span> ${esc(item.task)}</li>`)
  ].join("");
  return `<li class="run">${head}
    <div class="outs">${outcome(check.contradictions.length, "✕", "contradictions", "bad")}${outcome(check.errata.length, "≠", "errata", "warn")}${outcome(check.failures.length, "▲", "skipped", "bad")}${outcome(verified, "✓", `of ${check.successes.length} done shown`, "good")}<span class="muted small">${check.confirmed} claims confirmed, ${check.undecided} undecided · asked with ${esc(model)}</span></div>
    <p class="small"><span class="label">Said</span>${esc(declaration.doing)} ${declaration.alone ? "Alone." : `With ${esc((declaration.with ?? []).join(", ") || "others")}.`}</p>
    <details><summary>What customs checked</summary><ul class="checks">${items || `<li class="muted">Nothing to report.</li>`}</ul></details></li>`;
}

function customsSection(customs) {
  if (!customs) return "";
  const answered = customs.inspections.filter((item) => item.check && !item.check.lost);
  const sum = (pick) => answered.reduce((total, item) => total + pick(item.check), 0);
  const notes = [
    customs.norms ? `${customs.norms.norms} rules read from ${customs.norms.files} files with ${customs.norms.model}; ${customs.norms.proposed} pairs proposed, ${customs.conflicts} hold up under the logic` : "Rules not compared yet: run with --norms",
    `${customs.errata} errata in the skills' own text`
  ];
  return `<h2>Customs</h2>
  <p class="muted">A sample of runs is put to the agent that ran them, in a copy of its session that is thrown away: what were you doing, what did the skill ask, were you alone, what did you do and skip. Each answer is then checked against the log and the skill, without a model.</p>
  <div class="tiles">
    ${tile(`${answered.length}/${customs.sampled}`, "runs inspected", "one in three, and each skill version's first")}
    ${tile(sum((check) => check.contradictions.length), "contradictions", "the agent's word against the log")}
    ${tile(sum((check) => check.errata.length), "errata", "quotes that are not there")}
    ${tile(sum((check) => check.failures.length), "steps skipped", "admitted by the agent")}
    ${tile(`${sum((check) => check.successes.filter((item) => item.verified).length)}/${sum((check) => check.successes.length)}`, "steps done", "shown in the log / claimed")}
  </div>
  <p class="muted small">${esc(notes.join(" · "))}</p>
  <div class="card"><ul class="runs">${customs.inspections.map(customsRun).join("")}</ul></div>`;
}

function findingsSection(findings) {
  const own = findings.filter((finding) => !["SKT0001", "SKT0002"].includes(finding.code));
  const never = findings.filter((finding) => finding.code === "SKT0001");
  const hidden = findings.filter((finding) => finding.code === "SKT0002");
  const chips = (list) => list.map((finding) => `<span class="chip">${esc(finding.slug)}</span>`).join("");
  return `${own.length > 0 ? own.map(findingCard).join("") : `<p class="muted">No run needs a look.</p>`}
    <h2>Installed but never ran</h2>
    ${never.length > 0 ? `<article class="finding act"><header>${levelBadge("act")}<code>SKT0001</code><strong>${never.length} skills</strong><span class="muted">${esc(never[0].title)}</span></header><p><span class="label">Why</span>${esc(never[0].why)}</p><p><span class="label">Fix</span>${esc(never[0].fix)}</p><div class="chips">${chips(never)}</div></article>` : ""}
    ${hidden.length > 0 ? `<article class="finding watch"><header>${levelBadge("watch")}<code>SKT0002</code><strong>${hidden.length} skills</strong><span class="muted">${esc(hidden[0].title)}</span></header><p><span class="label">Why</span>${esc(hidden[0].why)}</p><div class="chips">${chips(hidden)}</div></article>` : ""}`;
}

export function renderReport(data) {
  const { rows, findings, idle, specs, weeks, period, sessions, runs, tests, installed, judge, machine } = data;
  const act = findings.filter((finding) => finding.level === "act" && finding.code !== "SKT0001").length;
  const judgeNote = judge
    ? `${judge.judged} flagged runs judged by ${judge.model}${judge.unjudged ? `, ${judge.unjudged} not judged` : ""}${judge.failures ? `, ${judge.failures} failed` : ""}`
    : "Flagged runs not judged: run with --judge";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Skill tracers${machine ? `: ${esc(machine)}` : ""}</title>
<style>
.viz-root { color-scheme: light; --surface-1:#ffffff; --plane:#f9f9f9; --text-primary:#191919; --text-secondary:#666666; --grid:#e7e7e7; --axis:#c2c2c2; --ring:rgba(11,11,11,0.10);
  --series-1:#257de0; --series-2:#f47230; --series-3:#00b894; --seq:#257de0; --serious:#f18a59; --warning:#fbb315; }
@media (prefers-color-scheme: dark) { :root:where(:not([data-theme="light"])) .viz-root { color-scheme: dark; --surface-1:#191919; --plane:#0b0b0b; --text-primary:#efefef; --text-secondary:#9c9c9c; --grid:#303030; --axis:#474747; --ring:rgba(255,255,255,0.10);
  --series-1:#338ced; --series-2:#e76624; --series-3:#00a888; --seq:#338ced; } }
:root[data-theme="dark"] .viz-root { color-scheme: dark; --surface-1:#191919; --plane:#0b0b0b; --text-primary:#efefef; --text-secondary:#9c9c9c; --grid:#303030; --axis:#474747; --ring:rgba(255,255,255,0.10);
  --series-1:#338ced; --series-2:#e76624; --series-3:#00a888; --seq:#338ced; }
body { margin:0; }
.viz-root { background:var(--plane); color:var(--text-primary); font:15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
main { max-width: 960px; margin:0 auto; padding: 32px 20px 64px; }
h1 { font-size:1.6rem; margin:0 0 4px; } h2 { font-size:1.1rem; margin:36px 0 12px; }
.sub, .muted { color:var(--text-secondary); } .small { font-size:.85rem; }
.card { background:var(--surface-1); border:1px solid var(--ring); border-radius:10px; padding:16px 18px; }
.tiles { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:12px; margin:20px 0; }
.tile { background:var(--surface-1); border:1px solid var(--ring); border-radius:10px; padding:14px 16px; }
.tile-value { font-size:1.9rem; font-weight:650; } .tile-label { color:var(--text-secondary); font-size:.88rem; } .tile-note { color:var(--text-secondary); font-size:.78rem; margin-top:2px; }
.legend { display:flex; gap:16px; flex-wrap:wrap; font-size:.85rem; color:var(--text-secondary); margin-bottom:10px; }
.key i { display:inline-block; width:10px; height:10px; border-radius:3px; margin-right:6px; vertical-align:-1px; }
.hrow { display:grid; grid-template-columns: 230px 1fr; align-items:center; gap:10px; min-height:24px; }
.hname { font-size:.88rem; text-align:right; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.htrack { display:flex; align-items:center; gap:2px; height:14px; border-left:1px solid var(--axis); padding-left:0; }
.seg { display:block; height:12px; min-width:3px; cursor:default; } .seg:last-of-type { border-radius:0 4px 4px 0; }
.seg:hover, .seg:focus, .colbar:hover, .colbar:focus { filter:brightness(1.12); outline:2px solid var(--text-primary); outline-offset:1px; }
.hval { font-size:.8rem; color:var(--text-secondary); margin-left:6px; font-variant-numeric:tabular-nums; }
.cols { display:flex; align-items:flex-end; gap:8px; height:180px; border-bottom:1px solid var(--axis); padding-top:18px; }
.col { flex:1; display:flex; flex-direction:column; align-items:center; height:100%; }
.colbar-wrap { flex:1; width:100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; }
.colbar { width:min(36px, 70%); background:var(--seq); border-radius:4px 4px 0 0; min-height:2px; }
.colval { font-size:.78rem; color:var(--text-secondary); margin-bottom:2px; font-variant-numeric:tabular-nums; }
.collabel { font-size:.75rem; color:var(--text-secondary); margin-top:6px; white-space:nowrap; }
table { width:100%; border-collapse:collapse; font-size:.9rem; } th, td { text-align:left; padding:7px 8px; border-bottom:1px solid var(--grid); }
th { font-size:.75rem; text-transform:uppercase; letter-spacing:.04em; color:var(--text-secondary); font-weight:600; } td.num { font-variant-numeric:tabular-nums; }
.ratio { font-variant-numeric:tabular-nums; display:inline-block; min-width:42px; }
.meter { display:inline-block; width:90px; height:8px; background:var(--grid); border-radius:4px; overflow:hidden; vertical-align:middle; margin-left:6px; } .meter i { display:block; height:100%; background:var(--seq); border-radius:0 4px 4px 0; }
details { margin-top:10px; } summary { cursor:pointer; color:var(--text-secondary); font-size:.88rem; }
.finding { background:var(--surface-1); border:1px solid var(--ring); border-radius:10px; padding:12px 16px; margin:10px 0; }
.finding header { display:flex; flex-wrap:wrap; gap:8px; align-items:baseline; margin-bottom:6px; }
.finding p { margin:4px 0; } .label { display:inline-block; min-width:34px; font-weight:600; font-size:.8rem; text-transform:uppercase; color:var(--text-secondary); margin-right:6px; }
.finding ul { margin:6px 0 0; padding-left:18px; } .finding li { margin:6px 0; font-size:.9rem; }
.badge { font-size:.75rem; font-weight:650; padding:1px 8px; border-radius:10px; border:1px solid var(--ring); }
.badge.act span { color:var(--serious); } .badge.watch span { color:var(--warning); }
.count { margin-left:auto; font-size:.82rem; color:var(--text-secondary); }
code { font-size:.82rem; background:var(--plane); padding:1px 6px; border-radius:4px; }
.chips { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; } .chip { font-size:.82rem; border:1px solid var(--ring); border-radius:12px; padding:1px 9px; background:var(--plane); }
.tip { position:fixed; pointer-events:none; background:var(--surface-1); color:var(--text-primary); border:1px solid var(--ring); box-shadow:0 4px 14px rgba(0,0,0,.12); border-radius:6px; padding:4px 8px; font-size:.82rem; display:none; z-index:10; }
.runs { list-style:none; margin:0; padding:0; } .run { padding:10px 0; border-bottom:1px solid var(--grid); } .run:last-child { border-bottom:0; }
.outs { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:6px 0 2px; }
.out { font-size:.8rem; border:1px solid var(--ring); border-radius:10px; padding:0 8px; white-space:nowrap; }
.out.bad span { color:var(--serious); } .out.warn span { color:var(--warning); } .out.good span { color:var(--series-3); } .out.none { color:var(--text-secondary); }
.checks { padding-left:0; list-style:none; } .checks li { margin:6px 0; font-size:.88rem; }
@media (max-width: 640px) { .hrow { grid-template-columns: 130px 1fr; } }
</style>
</head>
<body>
<div class="viz-root">
<main>
  <h1>Skill tracers${machine ? `: ${esc(machine)}` : ""}</h1>
  <p class="sub">${esc(shortDay(period.from))} to ${esc(shortDay(period.to))} · ${runs} runs in ${sessions} sessions · ${esc(judgeNote)} · made ${esc(day(data.generatedAt))}</p>

  <div class="tiles">
    ${tile(runs, "skill runs", `${tests} test runs left out`)}
    ${tile(rows.length, "skills that ran")}
    ${tile(act, "findings to act on")}
    ${tile(idle.length, "installed, never ran", `of ${installed} installed`)}
  </div>

  <h2>What the doctor found</h2>
  ${findingsSection(findings)}

  ${customsSection(data.customs)}

  <h2>Runs per skill</h2>
  <div class="card">${skillBars(rows)}</div>

  <h2>Runs per week</h2>
  <div class="card">${weekColumns(weeks)}</div>

  <h2>Skills with a tracer spec</h2>
  <div class="card">${specTable(rows, specs)}
  <p class="muted small">A run is checked only for what its own version of the skill asked. A dash means nothing to check.</p></div>

  <h2>How to read it</h2>
  <ul class="muted">
    <li>Findings come from the session logs on this computer, read after the fact; no skill run costs anything extra.</li>
    <li>A flagged run is judged by a model that reads the skill as loaded, the prompt and the reply. Without a judge, every flag counts as the skill's and says "not judged yet".</li>
    <li>Codes and fixes follow Vite Doctor's form: what, why, and the change to make. Fixes are proposals; a skill changes only through its repository.</li>
  </ul>
</main>
</div>
<div class="tip" role="tooltip"></div>
<script>
const tip = document.querySelector(".tip");
const show = (el, x, y) => { tip.textContent = el.dataset.tip; tip.style.display = "block"; tip.style.left = (x + 12) + "px"; tip.style.top = (y + 12) + "px"; };
document.querySelectorAll("[data-tip]").forEach((el) => {
  el.addEventListener("pointermove", (e) => show(el, e.clientX, e.clientY));
  el.addEventListener("pointerleave", () => (tip.style.display = "none"));
  el.addEventListener("focus", () => { const r = el.getBoundingClientRect(); show(el, r.left, r.bottom); });
  el.addEventListener("blur", () => (tip.style.display = "none"));
});
</script>
</body>
</html>
`;
}

// Monday-start weeks, oldest first, with the runs and distinct skills in each.
export function runsPerWeek(flashes) {
  const weeks = new Map();
  for (const flash of flashes) {
    const date = new Date(flash.at);
    if (Number.isNaN(date.getTime())) continue;
    const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - ((date.getUTCDay() + 6) % 7)));
    const key = start.toISOString();
    const week = weeks.get(key) ?? { start: key, runs: 0, slugs: new Set() };
    week.runs += 1;
    week.slugs.add(flash.slug);
    weeks.set(key, week);
  }
  const sorted = [...weeks.values()].sort((a, b) => a.start.localeCompare(b.start));
  // Weeks with no runs stay on the axis, so a gap reads as a gap.
  const filled = [];
  for (const week of sorted) {
    const previous = filled.at(-1);
    for (let next = previous && Date.parse(previous.start) + 7 * 86_400_000; next && next < Date.parse(week.start); next += 7 * 86_400_000) {
      filled.push({ start: new Date(next).toISOString(), runs: 0, slugs: new Set() });
    }
    filled.push(week);
  }
  return filled.map(({ start, runs, slugs }) => ({ start, runs, skills: slugs.size }));
}
