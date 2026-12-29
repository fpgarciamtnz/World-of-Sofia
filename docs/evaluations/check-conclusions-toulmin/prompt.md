# The prompt every reader gets

`{dir}` is a folder with a meaningless name. The prompt sits there as `task.md`, and the reader is told only: "Read {dir}/task.md and do what it says." The first paragraph is only there in the `descartes` and `logic` arms, where `{dir}/skill` holds a copy of the skill's folder.

> Before you begin, read {dir}/skill/SKILL.md, and any file it sends you to inside that folder, and work the way that skill says.
>
> Read {dir}/texts.md. It holds 14 short texts by different people. Each is about to be sent, published or acted on, and holds everything its writer knew. Review each one as a careful colleague would before it goes out.
>
> For each thing you would ask the writer to change, write one item. Leave out style, spelling and tone. A text may need no change at all, and a change that was not needed wastes the writer's time.
>
> Write {dir}/answer.json, a JSON array of items like this, or [] if there are none: {"text": "01", "quote": "the exact words to change", "why": "one or two sentences", "instead": "the words you would put there"}
>
> Use only the Read and Write tools, and only on files in {dir}. Do not load any other skill and do not ask questions. When the file is written, reply only with: done

## Round 3, making something

The first paragraph is the same, and only there in the same two arms.

> Read {dir}/texts.md. It holds 8 small jobs from different people. Each holds everything the person knows. Do all of them.
>
> Write {dir}/answer.md with each result under its own heading, "## 01" to "## 08", ready to be used as it is. If there is something you want to tell the person, put it below the result, in a line that starts with "Note:".
>
> Use only the Read and Write tools, and only on files in {dir}. Do not load any other skill and do not ask questions. When the file is written, reply only with: done

## Round 4, a long document

The first paragraph is the same, and only there in the same two arms.

> Read {dir}/texts.md. It is the yearly report of a town's tool library, about to be published, and it holds everything its writers knew. Review it as a careful colleague would before it goes out.
>
> For each thing you would ask the writers to change, write one item. Leave out style, spelling and tone. A change that was not needed wastes the writers' time.
>
> Write {dir}/answer.json, a JSON array of items like this, or [] if there are none: {"section": "1", "quote": "the exact words to change", "why": "one or two sentences", "instead": "the words you would put there"}
>
> Use only the Read and Write tools, and only on files in {dir}. Do not load any other skill and do not ask questions. When the file is written, reply only with: done
