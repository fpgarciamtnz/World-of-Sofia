<p align="center">
  <img src="docs/assets/banner.svg" alt="World of Sofia: the ecosystem where philosophy meets AI" width="100%">
</p>

**A model never meets the world, only its context.** It reasons over tokens about things, never the things themselves, like a prisoner of Plato's cave reading shadows fluently, where coherence passes for truth and a confident sentence for knowledge. That is an epistemological problem before it is an engineering one: what does the model know, what does it merely assume, and what does its context stand on without saying? Metaphysics has the distinctions it lacks: essence and accident, fact and belief, the thing and its appearance. Each skill turns one of these distinctions into a method an agent can apply to its own reality.

```bash
npx skills add fpgarciamtnz/World-of-Sofia
```

<p align="center"><sub>The installer asks which agent to install into: Claude Code, Codex, Cursor, and others.</sub></p>

## An ecosystem, not a toolbox

Each skill is independent: it does one job from start to finish and works alone, so a simple task loads only the one it needs. Complex work goes through **Sofia**, who orchestrates the rest along set paths: she picks the skills a task needs, puts them in order, and carries each one's findings to the next. Some skills also travel in fixed pairs: Descartes audits Magallanes, and Aquinas hands Descartes the essence a plan must keep.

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
| **[Orwell](skills/live-chat-drop-orwell)**<br><sub>`live-chat-drop-orwell`</sub> | Only for Drop, a tool for reviewing documents with live comments. Long answers and options go to the chat; the comment's thread gets a one-line pointer. | Someone is reviewing a drop, or Drop reports a new comment. |
| **[Magallanes](skills/boil-the-ocean-magallanes)**<br><sub>`boil-the-ocean-magallanes`</sub> | Takes a huge request at full size: keeps the destination and the limits, and goes around every obstacle. | A rewrite, port, or rebuild looks like too much work, or the way looks blocked. |

Call a skill by name, or describe the work and your agent loads the one that matches.

### Example: how Sofia organizes a task

One of Sofia's set paths runs a task through three phases in order, each with its own lead skills: first make it work, then make it efficient, then make it look right.

```mermaid
flowchart LR
  S(("Sofia")) --> P1["<b>1 · Make it work</b><br>Aquinas<br>Magallanes<br>Descartes"]
  P1 --> P2["<b>2 · Make it efficient</b><br>Kondo<br>Hegel<br>Descartes"]
  P2 --> P3["<b>3 · Make it look right</b><br>Cicero<br>Ortega y Gasset<br>Kondo"]
```

## Why these names

| Name | The idea behind it |
| --- | --- |
| **Sofia** | *Sophia* is Greek for wisdom. Aristotle's practical wisdom, *phronesis*, is knowing which virtue a situation calls for and in what measure. Sofia picks the few skills a task needs and leaves out the rest. |
| **Descartes** | *Cogito, ergo sum.* Descartes doubted everything until he reached the one thing he could not doubt. Only what can be argued to exist, with evidence behind it, counts as known; everything else stays an assumption until it is checked. |
| **Aquinas** | Aquinas separated essence, what makes a thing what it is, from accident, what merely happens to it. Find the essence of a request before anyone plans around its accidents. |
| **Ortega y Gasset** | *Yo soy yo y mi circunstancia*: I am I and my circumstance. An AI is itself and its context. Ortega also taught that we hold ideas but live inside beliefs we never state: *las ideas se tienen; en las creencias se está*. Bring those unstated beliefs to light. |
| **Hegel** | Synthesis, Hegel's *Aufhebung*: a conflict is not settled by picking a side but by lifting both into something that keeps what was true in each. Set new code against what already exists, keep what works, transform what no longer fits, and drop the rest. |
| **Kondo** | Keep only what sparks joy. Here that means only what justifies its presence: every file, rule, and line must earn the cost of existing. |
| **Cicero** | For Cicero, eloquence was an art with a technique, learned and practised, not a gift. Judge a message or a screen as a rhetor would: by what it does to its audience. |
| **Orwell** | Big Brother is watching your comments. While you read and give feedback, the agent works in the shadows, woken by every comment, and the answers too big for a thread come back to your chat. |
| **Magallanes** | Not a philosopher, a navigator. Everyone knew the Earth was round; nobody had sailed around it. Barred from the eastern route, Magellan went west, and his expedition was the first to circle the globe. Don't let an AI's caution shrink your plans: keep the destination, and change only the route. |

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
