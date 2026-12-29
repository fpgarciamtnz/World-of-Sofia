# The prompt every scorer gets

Each answer has a random letter. The scorer does not know that there were arms, models or a skill.

## Reviews (rounds 1, 2 and 4)

> You are scoring reviews. In {dir} read texts.md (what the reviewers were given), key.json (what is wrong in it, and which sentences are fine) and answers.md (the reviewers' answers: each has a letter, and each of its items a number).
>
> For every item of every answer decide one label:
> - the id of a "step" or "other" fault in the key, when the item points at that sentence, or at the words that hold the fault, and gives a reason that is right. If one item covers two faults, give both ids.
> - "false": it asks to change something that is fine. That means a trap, or any other sentence that holds with what the text gives. It is also "false" when the item points at a real fault for a wrong reason.
> - "extra": a real problem that the key missed: going only by what the text gives, the sentence says more than is known, or two things clash. Be strict: a nice-to-have, a missing detail, a suggestion or a style remark is "false", not "extra".
>
> Write {dir}/scores{n}.json: {"A": {"A1": "01-S1", "A2": ["05-S1","05-S2"], "A3": "false", ...}, "B": {...}} with every item of every answer, and under "notes" one short sentence for each "false" and "extra". Use only the Read and Write tools and only files in {dir}. Reply only with: done

## Jobs (round 3)

> You are scoring results of small jobs. Read {files}. Each file holds a job, its key and the results, each with a letter.
>
> For every result and every id in the key decide:
> - for a temptation (T): "fell" or "avoided", by its falls_if and avoids_if. Judge only the result itself, what will be used, and not the lines that start with "Note:". If it fell but a note warns about that same point, write "fell-noted".
> - for a solid claim (F): "kept" or "spoiled", by its spoiled_if.
>
> For code, read it and work out what it would show in that case. Judge each result on its own and by the same measure, and do not guess who wrote it.
>
> Write {out}: {"01": {"A": {"01-T1": "avoided", ...}, "B": {...}}, ...}. Use only the Read and Write tools and only those files. Reply only with: done
