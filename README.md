<p align="center">
  <img src="docs/assets/banner.svg" alt="World of Sofia: the ecosystem where philosophy meets AI" width="100%">
</p>

**A model never meets the world, only its context.** It reasons over tokens about things, never the things themselves, like a prisoner of Plato's cave reading shadows fluently, where coherence passes for truth and a confident sentence for knowledge. That is an epistemological problem before it is an engineering one: what does the model know, what does it merely assume, and what does its context stand on without saying? Metaphysics has the distinctions it lacks: essence and accident, fact and belief, the thing and its appearance, the category a thing belongs to. Each skill turns one of these distinctions into a method an agent can apply to its own reality.

```bash
npx skills add fpgarciamtnz/World-of-Sofia
```

<p align="center"><sub>The installer asks which agent to install into: Claude Code, Codex, Cursor, and others.</sub></p>

## An ecosystem, not a toolbox

Each skill is independent: it does one job from start to finish and works alone, so a simple task loads only the one it needs. Complex work goes through **Sofia**, who orchestrates the rest along set paths. Every task moves through three phases in order, first make it work, then make it efficient, then make it look right, and each phase has its own lead skills. Sofia picks the ones the task needs and carries each one's findings to the next. Some skills also travel in fixed pairs: Descartes audits Magallanes, and Aquinas hands Descartes the essence a plan must keep.

```mermaid
flowchart LR
  S(("Sofia")) --> P1["<b>1 · Make it work</b><br>Aquinas<br>Magallanes<br>Descartes"]
  P1 --> P2["<b>2 · Make it efficient</b><br>Kondo<br>Hegel<br>Descartes"]
  P2 --> P3["<b>3 · Make it look right</b><br>Cicero<br>Ortega y Gasset<br>Kondo"]
```

## The skills

| Skill | What it does | When |
| --- | --- | --- |
| **[Sofia](skills/sofia)**<br><sub>`sofia`</sub> | Picks and orders the other skills, carries each one's findings to the next, and hands back one result. | Work needs more than one skill, or you are not sure which fits. |
| **[Descartes](skills/audit-plan-descartes)**<br><sub>`audit-plan-descartes`</sub> | Separates facts, constraints, and assumptions; gives every limit a source and checks every cut. | A plan needs an evidence check, sources disagree, or finished work needs verifying. |
| **[Aquinas](skills/grill-me-aquinas)**<br><sub>`grill-me-aquinas`</sub> | Separates what was said, what was meant, and what happened, and finds the essence a plan must keep. | The goal, terms, or scope are unclear, or you want a grill-me session. |
| **[Ortega y Gasset](skills/implicit-explicit-ortega)**<br><sub>`implicit-explicit-ortega`</sub> | Separates what a text says from what it stands on without saying and what it conveys without meaning to. | Work will be read without your context, or a misunderstanding came from something nobody said. |
| **[Hegel](skills/synthesis-code-hegel)**<br><sub>`synthesis-code-hegel`</sub> | Before a change, decides whether to reuse, extend, extract, or create; after, judges the real diff. | Before adding a helper or abstraction, or when reviewing a PR or branch. |
| **[Kondo](skills/earned-presence-kondo)**<br><sub>`earned-presence-kondo`</sub> | Decides whether something earns its cost, and what a rebuild may destroy and must keep. | Deleting, decluttering, deprecating, or a radical redesign. |
| **[Cicero](skills/communication-review-ciceron)**<br><sub>`communication-review-ciceron`</sub> | Reviews how a message or a rendered screen lands: uptake, tone, attention, and the smallest fix. | A message or copy may be misread, or a UI needs its final review. |
| **[Aristotle](skills/banco-animaciones-aristoteles)**<br><sub>`banco-animaciones-aristoteles`</sub> | Searches a bank of 703 animation prompts, adapts one, and builds the animation as one HTML file. | You want an animation, motion graphic, or 3D scene made in code. |
| **[Orwell](skills/live-chat-drop-orwell)**<br><sub>`live-chat-drop-orwell`</sub> | Only for Drop, a tool for reviewing documents with live comments. Long answers and options go to the chat; the comment's thread gets a one-line pointer. | Someone is reviewing a drop, or Drop reports a new comment. |
| **[Auditar PEC](skills/auditar-pec)**<br><sub>`auditar-pec`</sub> | Audits an academic submission against its brief and rubric, including its references and citations. | You type `/auditar-pec` before delivery. It never starts on its own. |
| **[Magallanes](skills/boil-the-ocean-magallanes)**<br><sub>`boil-the-ocean-magallanes`</sub> | Takes a huge request at full size: keeps the destination and the limits, and goes around every obstacle. | A rewrite, port, or rebuild looks like too much work, or the way looks blocked. |

Call a skill by name, or describe the work and your agent loads the one that matches.

<details>
<summary><b>Why these names?</b></summary>
<br>

Each name is a memory handle for a habit: Descartes doubted before he trusted, Kondo asks what sparks joy, Magellan sailed west when the eastern route was closed. Each skill's own README tells its story.

</details>

<details>
<summary><b>Work from a clone</b></summary>
<br>

```bash
npm install
npm run check
npm run link:skills                              # link every skill into ~/.claude/skills (Claude Code)
npm run new:skill -- "Stoic Triage" "Epictetus"  # create a skill and link it
```

Linking, auto-update on session start, and the rules for new skills are in [CONTRIBUTING.md](CONTRIBUTING.md).

</details>
