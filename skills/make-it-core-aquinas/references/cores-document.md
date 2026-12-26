# The Cores Document

One document per piece of work, always in this order, so that anyone who has read one can read the next. Write it in the user's language. Leave out a section that has nothing to say, except the cores and their atoms.

## Format

```markdown
# The cores of <subject>

<Date>. **Proposal** or **Said by <the user>**. What was taken apart, with its link, and what was left untouched.

*To continue this, or to write or build from it, load the `make-it-core-aquinas` skill first. A core marked Proposed or Open is not settled yet.*

**In short.** How many atoms and cores, and the one thing worth knowing first.

What they say together:

> <One sentence that joins the cores.>

## The cores

| Core | What it holds | Atoms | State |
| --- | --- | --- | --- |
| **A · <Name>** | <One sentence> | 1 to 6 | Proposed |

## What taking it apart shows

1. **<Finding that changes something.>** The evidence, with the atom's number.

## Where it clashes

**<The question behind the clash>** Both sides, with their atoms, and what would settle it.

## The cores, taken apart

### Core A · <Name>

> <The core's sentence>

| Atom | What it says | What it is | Where it comes from |
| --- | --- | --- | --- |
| 1 | <One single thing> | Essential · Confirmed | <Who said it, or where it was seen> |
| 2 | <One single thing> | Detail · Repeated | <Every source> |
| 3 | <One single thing> | Essential · Possible | Nobody yet. Proposed by Aquinas |
| 4 | <One single thing> | Essential · Confirmed · Rule | <Who set it> |

### Rules for every core

| Atom | What it says | Where it comes from |
| --- | --- | --- |

## What is missing

1. <What has to be said, checked, or decided before building.>

## Which block each atom comes from

| Source | Block | Atoms |
| --- | --- | --- |
```

In Spanish, use these headings and words, so that every document matches:

| English | Spanish |
| --- | --- |
| The cores of <subject> · In short · What they say together | Los núcleos de <tema> · En corto · Lo que dicen juntos |
| To continue this, or to write or build from it, load the `make-it-core-aquinas` skill first. A core marked Proposed or Open is not settled yet. | Para seguir, o para escribir o construir desde aquí, carga antes la skill `make-it-core-aquinas`. Un núcleo Propuesto o Abierto todavía no está decidido. |
| The cores: Core, What it holds, Atoms, State | Los núcleos: Núcleo, Lo que sostiene, Átomos, Estado |
| Open, Proposed, Said by the user | Abierto, Propuesto, Dicho por <nombre> |
| What taking it apart shows · Where it clashes | Qué se ve al desmontarlo · Dónde choca |
| The cores, taken apart | Los núcleos, desmontados |
| Atom, What it says, What it is, Where it comes from | Átomo, Lo que afirma, Qué es, De dónde sale |
| Essential, Detail · Possible, Confirmed, Repeated · Rule, Exception | Esencial, Detalle · Posible, Comprobado, Repetido · Regla, Excepción |
| data, reading, comparison, hypothesis, limit, decision | dato, lectura, contraste, hipótesis, límite, decisión |
| Rules for every core · What is missing | Reglas para todos los núcleos · Qué falta |
| Which block each atom comes from: Source, Block, Atoms | De qué bloque sale cada átomo: Fuente, Bloque, Átomos |

## How To Fill It

- **The line about loading the skill** goes in every document. Whoever opens it later, in a new session, has only the document, and without that line they tend to build from cores nobody has confirmed.
- **State** is one of three: *Open*, when the user has not said it and it was theirs to say first; *Proposed*, when Aquinas wrote it; *Said by the user*, when they put it in their words. A core corrected by evidence goes back to *Proposed* until the user says it again. Keep their earlier sentence under the new one.
- **What it is** holds one answer for place, one for backing, and a third only when the atom sets a rule or is an exception. Add the kind (data, reading, comparison, hypothesis, limit, decision) when it changes what can be done with the atom.
- Before saving, read each core's sentence against its atoms: if an essential one is only possible, or all of them are, the sentence needs a "might".
- **Where it comes from** names people and places, not categories: "the user, today", "section 2 of the plan", "nobody yet".
- **The last table** is only for something finished. It lists every block, and says why when a block gave no atoms, for example because it was only an example.
- Numbers run through the whole document. A new atom takes the next free number, and a removed one leaves its number unused.
- When a core is only an idea waiting for the user, its section holds their exact words, the question, and no atoms of yours.

On Drop, show the answers as badges, with these colors in every document so they are recognized at a glance: Essential `primary`, Detail `neutral`, Possible `success`, Confirmed `info`, Repeated `warning`, Rule `error`, Exception `warning`. For example, `:badge[Essential]{color="primary"}`. Anywhere else, write the plain words.

## A Small Example

> "My grandmother's bread comes out better because she lets it rest all night, although in August it sometimes spoils."

### Core A · When the bread comes out well

> My grandmother's bread rests all night and comes out better. In August it sometimes spoils. It **might** be that what counts is the dough reaching the right point, and not the night.

| Atom | What it says | What it is | Where it comes from |
| --- | --- | --- | --- |
| 1 | The bread is my grandmother's | Detail · Confirmed | The speaker |
| 2 | It comes out better | Essential · Confirmed | The speaker |
| 3 | It is better *because of* the rest | Detail · Possible | The speaker's reading. Nobody has compared |
| 4 | It rests all night | Detail · Repeated | Everyone who has watched her |
| 5 | In August it sometimes spoils | Essential · Confirmed | The speaker |
| 6 | It comes out well when the dough reaches the right point | Essential · Possible | Nobody yet. Proposed by Aquinas |
| 7 | We say "this bread", never "bread" | Essential · Confirmed · Rule | The speaker, who knows only one kitchen |

Atom 5 got in the way of "resting all night makes bread better", and that is how atom 6 appeared. Since 6 is essential and only possible, the core is written with "might".
