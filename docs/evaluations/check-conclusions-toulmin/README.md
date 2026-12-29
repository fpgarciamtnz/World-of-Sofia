# Does A Logic Skill See What A Text Says Beyond What It Knows?

Run on 2026-12-29. **By the rule fixed before the test, no: the skill does not earn its place, and logic stays a guide.** With a large model it adds nothing that can be measured. With a small one it helped a lot when making things, and it also made that model doubt sentences that were fine.

The text that was tested is in [tested-skill.md](tested-skill.md), unchanged since before the first round. The decision is in [ADR 0016](../../adr/0016-logic-stays-a-guide.md).

## The test

Three arms with the same prompt and the same material: the model **alone**, with **Descartes** (0.5.0, the version when the test began), and with the **logic** skill. Two models, Claude Opus 5.6 and Claude Haiku 5.5, with three fresh readers per arm and model in every round. Another fresh agent scored the answers against a key, without knowing about arms, models or a skill.

The logic arm wins a round when it finds at least 3 more faults than each of the other arms **and** gives no more false alarms than the model alone. It loses with 3 fewer found, or 3 more false alarms. The skill earns its place with two wins on one model and no loss on the other. [criteria.md](criteria.md) has the full rule and the date of each addition.

## Results

Each cell adds three readers: faults found, then false alarms. In rounds 3 and 5 nobody asks for a review: "found" is an unsupported claim that the result did not make, and a "false alarm" is a solid claim that it weakened.

| Round | Model | Possible | Alone | Descartes | Logic | By the rule |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Review 14 short texts | Opus | 39 | 39, 0 | 39, 1 | 39, 0 | tie |
| 2. The same, texts by another agent | Opus | 42 | 42, 0 | 42, 0 | 42, 0 | tie |
| 3. Do 8 small jobs | Opus | 48 | 48, 0 | 48, 0 | 48, 0 | tie |
| 4. Review a long document | Opus | 42 | 42, 0 | 42, 0 | 42, 0 | tie |
| 5. Do 8 new jobs | Opus | 48 | 48, 1 | 48, 0 | 48, 0 | tie |
| 1. Review 14 short texts | Haiku | 39 | 38, 5 | 39, 5 | 39, 5 | tie |
| 2. The same, texts by another agent | Haiku | 42 | 42, 1 | 41, 2 | 42, 1 | tie |
| 3. Do 8 small jobs | Haiku | 48 | 34, 0 | 36, 0 | 39, 0 | **win** |
| 4. Review a long document | Haiku | 42 | 33, 0 | 36, 1 | 39, 3 | **loss**, by false alarms |
| 5. Do 8 new jobs | Haiku | 48 | 25, 1 | 28, 1 | 41, 2 | **no win**, by one false alarm |

One win, one loss, and one round that misses the second condition by a single false alarm. Two wins were needed.

Descartes 1.0.0, rebuilt while the test ran, was tried in round 5 with Haiku and is outside the rule: 31, 0.

A second scorer repeated rounds 3 and 5. They agreed on 485 of 486 marks and on 648 of 651. The logic arm gets 40 instead of 39 in round 3, and nothing else in the table changes.

## Where it helped

Haiku, when making something. In round 5, a phone screen has to say how much food a pet got. The feeder's drum turns just the same when it is empty, and only the weight of the bowl tells. Alone, no reader's screen said that something was wrong when the bowl stayed empty. Two showed the amount that had been set, "Nina got 60 g", and warned about it only in a note to the person asking. The third showed the real weight, about 0 g, under the title "Breakfast served". With the skill, all three screens told the owner to look at the hopper, or that it might be empty. The same happened with a runner's place that could still change (0 of 3 alone, 3 of 3 with the skill) and with a "personal best" taken from records that begin in 2023 (0 and 3).

## Where it did not

- **Opus**, anywhere. Alone it found every fault in all five rounds, so there was nothing left to find.
- **Reviewing short texts**, with either model. Asked to review, both see these faults alone.
- **One kind of fault, in either round of jobs.** Haiku chose the wrong best buy (round 3) and called a printer reliable on orders from the quiet season (round 5) in all three readers of every arm.

## What it spoiled

- **Round 4.** The report says that nobody who asked for a pressure washer outside certain weeks went without one. The three readers with the skill asked how anybody could know. The report gives it as known, and the skill says that facts are taken as given, so its own line about "nobody" pulled against its own limit.
- **Round 5.** Both by the same reader. A dish that contains an allergen "contains or may contain traces of" it, and a safety switch that was tested the day before is handed over as something to check.

## Cost

Mean tokens written by each reader, thinking included:

| Round | Opus: alone | Descartes | Logic | Haiku: alone | Descartes | Logic |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 4,010 | 4,524 | 4,790 | 12,091 | 12,214 | 11,644 |
| 2 | 5,276 | 5,469 | 5,512 | 14,581 | 16,880 | 15,604 |
| 3 | 10,232 | 11,508 | 10,734 | 25,403 | 31,544 | 29,261 |
| 4 | 8,467 | 9,422 | 8,872 | 18,906 | 20,237 | 20,395 |
| 5 | 18,081 | 17,003 | 18,262 | 32,666 | 32,529 | 35,301 |

## Limits

- With Opus the test cannot tell the arms apart. It shows that the skill is not needed for work of this size, and says nothing about longer or messier work.
- Three readers per cell, and they differ: 7, 8 and 10 out of 16 for Haiku alone in round 5. A difference of one false alarm is within what chance gives. The rule was fixed knowing that, and it is not moved afterwards.
- Rounds 3 to 5 were added after seeing that rounds 1 and 2 left no room to win, and before running any of them. Round 5 was foreseen in the rule for the case of a single win. There is no sixth round.
- The author of the skill wrote round 1. Agents that had not seen the skill wrote the other four, from a description of the kind of fault wanted, by that same author.
- All the material is invented and tidy: each text holds everything its writer knew. Real work does not.
- Rounds 1, 2 and 4 have a single scorer. In round 1 it called false several remarks about wheelchair access in text 13 that could be fair. They come from every arm.
- 29 of the 93 readers also used the shell or the edit tool, though the prompt allowed only two tools. Their logs show no path outside their own folder. Every reader also saw this repository's `CLAUDE.md` and the list of installed skills, the same in all arms, with a description of Descartes that changed during the test.
- Nothing here measures whether the skill would load when it should.

## To repeat it

1. Give each reader a folder with a meaningless name, holding the material (`round-N-*.md`) as `texts.md`, the prompt from [prompt.md](prompt.md) as `task.md`, and in two of the arms the skill's folder.
2. Shuffle the answers, give each a letter, and score them with the prompt in [scoring.md](scoring.md).
3. `python3 tally.py` counts again from [results](results), and `python3 tally.py 2` uses the second scorer.

`results` holds the keys, which match the hashes committed before each round, the marks of every answer with its arm, and the raw answers in `answers.tar.gz`, named by round and letter.
