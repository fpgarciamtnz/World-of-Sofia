# Change marks

## Markdown doc

Drop renders CriticMarkup:

| Change | Write |
| --- | --- |
| Removed | `{--old words--}` |
| Added | `{++new words++}` |
| Replaced | `{~~old words~>new words~~}` |

Mark the smallest span that changed. Do not mark text that stayed the same.

At the top, one line per round, newest first:

```md
> [!NOTE]
> **Cambios en v4:** comentario 5, el libro de códigos pasa de 23 a 13 códigos.
> **Cambios en v3:** comentario 2, se quita la frase de las empresas.
```

## Later rounds

Earlier marks stay. Text changed again keeps every version in order: `{--dos semanas--}{--tres semanas--}{++un mes++}`.

## Tables, long blocks, code

Replace the whole block, and keep the old one folded below it, without striking each cell:

```md
::details{summary="Antes de v4 (comentario 5): libro de 23 códigos"}
...the old table, unchanged...
::
```

CriticMarkup does not work inside code fences or Mermaid: for code use `::diff`, for a diagram say what changed in the list at the top.

## HTML, apps, sites

An HTML page uses `<del>` and `<ins>`, styled to read in light and dark. An app or site carries no marks: say what changed, before and after, in the version note and the reply.

## Clean copy

When the user asks: struck words deleted, inserted words kept as plain text, folded old blocks and the list removed. Drop's history keeps the marked versions.
