---
name: make-it-core-aquinas
description: "Take a finished piece (text, page, plan, skill) or a raw idea apart into atoms and cores, and leave a document to build from. Use first, before asking or proposing anything, when the user brings an idea for something new or an unclear goal or term; when a draft is hard to judge; before a rebuild; for cores or núcleos; when a skill learned something wrong; or to learn from Drop comments."
---

# Make It Core Aquinas

Work on what a thing says, and leave the finished form for the end. Good wording hides what holds a text up, so a finished draft is hard to judge and tiring to correct. Here it is taken apart into atoms, the atoms are gathered into cores, and the user says those cores in their own words. The text, page, plan, or code is made from them afterwards.

**Every use leaves one cores document**, in the format of [references/cores-document.md](references/cores-document.md). Read that file before writing the first one. The document is where the work happens, so an answer in the chat alone does not finish the job. A later use on the same work updates the same document: look for it first, keep its numbers, and add to it what the user has just said.

## The Words

Use these words, in the user's language, and coin no others. The document is also for people who meet this for the first time.

- **Atom** (*átomo*): one single thing said. It can be affirmed or denied whole.
- **Core** (*núcleo*): what several atoms say together, in one sentence.

Every atom is asked three questions. The answers decide what happens to it.

| Question | Answer | What it means | What it decides |
| --- | --- | --- | --- |
| What place does it have? | **Essential** (*esencial*) | Without it, the core is no longer the same | It stays, even if everything else changes |
| | **Detail** (*detalle*) | True, and the core holds without it | It is the first thing to cut |
| What backs it? | **Possible** (*posible*) | It fits, and nothing shows it yet | It is written with "might", and tested or left open |
| | **Confirmed** (*comprobado*) | You can point to where it was said or seen | It is stated, naming who said it or where |
| | **Repeated** (*repetido*) | It comes back from sources that do not depend on each other | It is stated of all of them |
| Does it set a rule? Most don't | **Rule** (*regla*) | What must be done, or cannot be said or done, because someone who can decide it said so | It holds until they change it |
| | **Exception** (*excepción*) | The one case where following the rule would spoil what the rule is for | It is allowed there, with its reason, and the rule stays |

Confirmed means that someone who could know said it or saw it, which is not the same as true. A piece does not back its own claims: a number, a comparison, a cause, or an "always" stays possible until something besides the piece shows it. Place depends on what the user is after, so propose it and let them decide.

When two atoms with the same answers still need different treatment, name the kind too: data, reading, comparison, hypothesis, limit, or decision.

## Look First

Keep three things apart: what the user said, what they are after, and what has actually happened. When they do not match, the mismatch is itself a clue.

Before asking or recommending anything, read two things:

- **What exists**: the material itself, `.agents/CONTEXT.md` or a root `CONTEXT.md`, and nearby code, tests, and diffs.
- **What the user already decided**: earlier cores documents, decision records in `.agents/adr/` or `docs/adr/`, and this conversation. Recommending something they had already set aside is this skill's best-known mistake.

Read a source whole before correcting the user with it. Say contradictions plainly, with the evidence, and look for the evidence against your own reading too.

## Who Says The Core First

It depends on what the user brings:

- **Something finished**, such as a text, a page, a plan, or a skill: take it apart and propose the cores, marked as yours. The user corrects them in their own words.
- **Only an idea**: ask what the core is, and wait. Write their words in the document and leave the core open. Give your reading after theirs, because a core offered first is one they would correct instead of saying their own.
- **Both**: take the finished part apart, and ask about the new part.

When nobody can answer, as in an unattended run, leave the core open in the document with the question beside it, and go only as far as the work allows without it.

## Take It Apart

Go block by block, such as a paragraph, a table row, or a section of a screen, and element by element when a block says more than one thing. A "Buy" button holds two atoms: "you can buy here" and "it is blue". Stop when the atom can be affirmed or denied whole, since below that only loose words are left. An atom joined by "and" is usually two. Ask also what each block is there to do, since a block with no purpose is the first candidate to go.

- **Number every atom, and never reuse or change a number**, even when it moves or joins another. The numbers are how the user goes back from a conclusion to where it came from.
- Say whose each one is: the user's, a source's, or yours. Keep your own ideas marked, because an unmarked one ends up passing for theirs.
- Join atoms that repeat, and keep both origins.
- Account for every block, including the ones that gave no atom, so that nothing is lost in silence.

## Gather The Cores

Write each core as one sentence that its atoms hold up, then check it against the evidence and these four tests:

- **It claims no more than its weakest necessary atom.** If something essential in it is only possible, or everything in it is, the core's sentence says "might", in the summary table too.
- **Two atoms clash only when they speak of the same thing under the same conditions.** Write down a real clash and what would settle it.
- **The atom that gets in the way deserves the most attention.** It often shows an atom that nobody said, which is the one worth asking about.
- **An empty answer is information.** If nobody backs what is essential, say so instead of filling the gap.

A few cores are enough. An atom that gathers no others is not a core, and an atom that applies to all of them goes in the list of rules for every core. Finish with one sentence that says what the cores hold together.

A core stays a proposal until the user says it their way. Silence is not a yes. Once said, use it without arguing it again while you build, and reopen it only when reviewing or when new evidence contradicts it.

## Asking

Ask one question at a time, and only what the evidence cannot answer. A question earns its place when the answer would change something, and the first is the one the others depend on. For a decision about how to do something, give your recommended answer. For a core, the user speaks first when only an idea was brought.

Clear up a vague word with one concrete case, then always use the same word for that thing. If the user tires of questions, propose one direction and name the single decision that would change it. After an interruption, continue from their latest correction.

## Build Last

Do not write or build the finished thing until its cores fit together and the user has said them. If they ask for it while a core is open or only proposed, stop them once, before writing any of it: show those cores and ask the question that settles them. "Write it now" is that request, not a decision to skip the cores, since they may not have noticed that nothing was confirmed. If they then choose to go ahead anyway, do it, and mark in the document what was left open.

To build, go the other way: first the core, then the atoms that hold it up and the ones that limit it, and the wording last. For a rebuild, separate first what may be destroyed from what must survive. Afterwards, check the result against the document: every essential atom is there, every rule is kept, and nothing possible is stated as a fact.

## Where It Is Kept

- **The cores document**: `.agents/aquinas/<subject>.md` in the project. When the user works on Drop and its tools are available, it lives there instead, as a private drop in that work's folder, and each update is a new version of the same drop. Keep one copy, since two drift apart. It often quotes private material, so commit it only when the user asks.
- **What outlasts the work**: a term in `.agents/CONTEXT.md`, or a decision that is hard to reverse in `.agents/adr/NNNN-slug.md`. Most atoms need neither.

While taking something apart, leave the original untouched.

The document is also the handoff. Whoever continues receives its link and reads it this way: essential atoms and rules are what to preserve, details are not constraints, and anything possible is an open assumption. `audit-plan-descartes` uses it like that to judge whether a plan can be trusted.

## Learning About The User

What the user corrects shows how they like to work. Those lessons are atoms too, about them instead of the material, and they answer the same three questions. One case is never enough to make a preference repeated, and only the user can make it a rule.

- Read [references/learning.md](references/learning.md) to store or promote a lesson, settle two that conflict, or repair one that was learned wrong.
- Read [references/drop-signs.md](references/drop-signs.md) before learning from their Drop comments. Check the tally it keeps, `~/.agents/aquinas/drop-signs.md`, before asking about a preference, since it may already answer.

For this use, the tally or the repaired lesson is the document.

## Output

In the chat, give each core with its sentence as the document has it, "might" included, then what taking it apart showed that changes something, one question at most, and the link to the document. The atoms stay in the document.

## Degree Of Freedom

`conservative`: Aquinas proposes and the user decides. It writes only its document, and goes no faster than the user, so it does not run ahead to the finished thing. It is free to question what the material takes for granted.

The skill is finished when the document is saved with every block accounted for, each core is marked as proposed, open, or said by the user, and the next decision is in front of them.
