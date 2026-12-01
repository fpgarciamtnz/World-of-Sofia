# Change marks

How to show, inside the drop, what this skill changed, keeping the old text readable beside the new for the whole review.

## Markdown doc

Drop renders CriticMarkup in Markdown docs:

| Change | Write | Reads as |
| --- | --- | --- |
| Removed words | `{--old words--}` | struck through |
| Added words | `{++new words++}` | marked as inserted |
| Replaced words | `{~~old words~>new words~~}` | old struck, new inserted |

Mark the smallest span that changed, a word or a phrase, rather than the whole paragraph, so the reviewer sees the difference at a glance. When most of a paragraph changed, strike the old paragraph and insert the new one after it.

Open the doc with a summary of the review, one line per round, newest first:

```md
> [!NOTE]
> **Cambios en v4:** comentario 3, el plazo pasa de dos a tres semanas; comentario 5, nueva sección de riesgos; comentario 7, se quita la tabla de costes.
> **Cambios en v3:** comentario 1, se reescribe el objetivo (deshace la decisión de v2).
```

Write the summary in the doc's language, one clause per change with its comment number, and say when a change undoes an earlier one.

## Earlier rounds

Keep earlier rounds' marks: struck text stays struck and inserted text stays marked, so the reviewer can still read every version in the doc. When text this skill already changed changes again, strike the newest text too and insert the replacement after it, keeping the order of the versions: `{--dos semanas--}{--tres semanas--}{++un mes++}`.

When the user asks for a clean copy, publish one version with the marks resolved: struck words deleted, inserted words kept as plain text, and the summary removed. Drop's version history keeps the marked versions.

## Code, diagrams, and other blocks

CriticMarkup does not work inside fenced code or Mermaid. For code, show the change with `::diff`, the old fence then the new, or with `ins={…}` and `del={…}` line ranges on one fence, as Drop's block reference shows. For a diagram, say what changed in the summary alert.

## Removed sections

A section or a block that leaves the doc stays where it was, struck, so it can still be read. When it is long, keep it folded in `::details{summary="Eliminado en v4 (comentario 7)"}` with its text struck inside.

## HTML page

Use `<del>` for removed text and `<ins>` for added text, styled so they read in light and dark themes, such as a line through for `del` and a tinted background for `ins`. Put the same summary box at the top of the page.

## App or site

An interface carries no marks, since a struck button would be a broken page. Say what changed in the version `note` and in each thread's reply, before and after, and add a before-and-after screenshot when the change is visual.

## Read it back

After publishing, open the doc with `read_drop` and check that each mark rendered: an unclosed `{++` or a mark inside a code fence shows as raw text, and `publish` warnings name the line.
