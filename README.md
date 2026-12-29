<p align="center">
  <img src="docs/assets/banner.svg" alt="World of Sofia: the ecosystem where philosophy meets AI" width="100%">
</p>

**A model never meets the world, only its context.** It reasons over tokens about things, never the things themselves, like a prisoner of Plato's cave reading shadows fluently, where coherence passes for truth and a confident sentence for knowledge. That is an epistemological problem before it is an engineering one: what does the model know, what does it merely assume, and what does its context stand on without saying? Metaphysics has the distinctions it lacks: essence and accident, fact and belief, the thing and its appearance. Each skill turns one of these distinctions into a method an agent can apply to its own reality.

```bash
npx skills add fpgarciamtnz/World-of-Sofia
```

<p align="center"><sub>The installer asks which agent to install into: Claude Code, Codex, Cursor, and others.</sub></p>

## An ecosystem, not a toolbox

Each skill is independent: it does one job from start to finish and works alone, so a simple task loads only the one it needs. Complex work goes through **Sofia**, who orchestrates the rest along set paths: she picks the skills a task needs, puts them in order, and carries each one's findings to the next. Some skills also travel in fixed pairs: Descartes audits Magallanes, and Aquinas hands Descartes the cores a plan must keep.

## The skills

| Skill | What it does | When |
| --- | --- | --- |
| **[Sofia](skills/sofia)**<br><sub>`sofia`</sub> | Picks and orders the other skills, carries each one's findings to the next, and hands back one result. | Work needs more than one skill, or you are not sure which fits. |
| **[Descartes](skills/audit-plan-descartes)**<br><sub>`audit-plan-descartes`</sub> | Follows every piece of a plan back to where it comes from, and names what rests on nothing or got lost. | A plan needs an evidence check, sources disagree, or finished work needs verifying. |
| **[Aquinas](skills/make-it-core-aquinas)**<br><sub>`make-it-core-aquinas`</sub> | Takes an idea or a finished piece apart into single claims, gathers them into cores, and leaves a document to build from. [The words it uses](docs/guides/aquinas-in-plain-words.md). | The goal or scope is unclear, a finished draft is hard to judge, or a rebuild is coming. |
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

A room full of philosophers, one tidier, one novelist, and one sailor. Here's how each got the job.

| Who | Why they're here |
| --- | --- |
| 🦉&nbsp;**Sofia** | Every family needs the one who knows whom to call. *Sophia* is Greek for wisdom, and Aristotle's practical kind, *phronesis*, is knowing what a moment needs and how much of it. Sofia reads the task, calls in exactly the right thinkers, and sends the rest home for tea. |
| 🔥&nbsp;**Descartes** | One winter, shut in a stove-heated room, René decided to doubt *everything*. His senses? Liars. His body? Maybe a dream. One thing survived: *Cogito, ergo sum*. Our Descartes is just as stubborn: if you can't argue it exists and show the evidence, it's an assumption wearing a fact's hat. |
| 🐂&nbsp;**Aquinas** | Thomas was so quiet his classmates called him the Dumb Ox, until his teacher warned them that this ox's bellow would be heard around the world. He loved telling *essence*, what makes a thing what it is, from *accident*, what merely happens to it. Ask our Aquinas for a blue button and he'll kindly ask which you care about: the blue, or the button. |
| 🐟&nbsp;**Ortega y Gasset** | *Yo soy yo y mi circunstancia*: I am I and my circumstance. Swap "circumstance" for "context window" and Ortega described every AI ever built, decades early. He also noticed we *have* ideas but *live inside* beliefs, like a fish that never mentions the water. Our Ortega points at the water. |
| 🤝&nbsp;**Hegel** | Hegel looked at every fight and saw a future friendship. Two sides clash, and out comes something better that keeps the best of both: *Aufhebung*, to cancel and keep at once. Your old code and your new feature aren't enemies; Hegel gets them to shake hands. |
| ✨&nbsp;**Kondo** | Hold each file. Does it spark joy? No? Thank it for its service and let it go. Not a philosopher, but nobody asks a sharper question: every file, rule, and line here must justify its presence, or into the box it goes. |
| 🏛️&nbsp;**Cicero** | Rome's greatest talker swore eloquence is no gift from the gods: it's a craft, with rules you can learn and drills you can practise. So our Cicero hears your message the way a Roman crowd would, and tells you exactly where they'd start yawning. |
| 👁️&nbsp;**Orwell** | Big Brother is watching... your comments. While you sip your coffee and scribble feedback, the agent works in the shadows, woken by every note you leave. Unlike the original, this one is on your side: when an answer is too big for a tiny thread, it slips it into your chat instead. |
| ⛵&nbsp;**Magallanes** | The only sailor in the room. Everyone *knew* the Earth was round; nobody had sailed around it. With the eastern route closed to him, Magellan simply turned west and kept going, and his crew came home the first to circle the globe. When an AI says "that's too big", Magallanes says: then let's go west. |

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
