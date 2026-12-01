# Change marks

How to show, inside the drop, what changed since the previous version. Mark only this version's changes, and clean the previous version's marks first.

## Markdown doc

Drop renders CriticMarkup in Markdown docs:

| Change | Write | Reads as |
| --- | --- | --- |
| Removed words | `{--old words--}` | struck through |
| Added words | `{++new words++}` | marked as inserted |
| Replaced words | `{~~old words~>new words~~}` | old struck, new inserted |

Mark the smallest span that changed, a word or a phrase, rather than the whole paragraph, so the reviewer sees the difference at a glance. When most of a paragraph changed, strike the old paragraph and insert the new one after it.

Open the doc with a summary of the round, replaced on each version:

```md
> [!NOTE]
> **Cambios en v4:** comentario 3, el plazo pasa de dos a tres semanas; comentario 5, nueva sección de riesgos; comentario 7, se quita la tabla de costes.
```

Write the summary in the doc's language, one clause per change with its comment number.

## Cleaning the previous round

Before marking a new version, turn the previous version's marks into plain text:

- `{--old--}` is deleted with its words.
- `{++new++}` keeps its words without the marks.
- `{~~old~>new~~}` keeps only `new`.
- The previous summary alert is replaced by this version's.

## Code, diagrams, and other blocks

CriticMarkup does not work inside fenced code or Mermaid. For code, show the change with `::diff`, the old fence then the new, or with `ins={…}` and `del={…}` line ranges on one fence, as Drop's block reference shows. For a diagram, say what changed in the summary alert.

## Removed sections

A section or a block that leaves the doc stays for one version as a struck stub where it was, such as `{--Sección «Costes» eliminada (comentario 7)--}`, so the reviewer sees where it went. The next round's cleaning removes the stub.

## HTML page

Use `<del>` for removed text and `<ins>` for added text, styled so they read in light and dark themes, such as a line through for `del` and a tinted background for `ins`. Put the same summary box at the top of the page.

## App or site

An interface carries no marks, since a struck button would be a broken page. Say what changed in the version `note` and in each thread's reply, before and after, and add a before-and-after screenshot when the change is visual.

## Read it back

After publishing, open the doc with `read_drop` and check that each mark rendered: an unclosed `{++` or a mark inside a code fence shows as raw text, and `publish` warnings name the line.
