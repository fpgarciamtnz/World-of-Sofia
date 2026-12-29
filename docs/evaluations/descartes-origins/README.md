# Does Descartes Find What Rests On Nothing?

Run on 2026-12-29 for `audit-plan-descartes` 1.0.0. Three conditions, with the same prompt and a fresh agent each time:

- **Alone**: the model with no skill.
- **Old**: version 0.5.0, with its two references.
- **New**: version 1.0.0.

## The rule, fixed before running

The new one wins over another if it finds more seeded faults in total, not fewer in either round, with no more false alarms. If all three find 90% or more, the test cannot tell them apart, and that is said. No case is changed after its first run.

## The cases

Ten invented plans, in [cases](cases), each with the request, the plan, the files the plan cites, and a key with its seeded faults and its sound pieces. Cases 1 to 8 are small, with 21 faults, and two of them have none. Cases 9 and 10 are longer, with 30 faults between them. `python3 split.py <folder>` unpacks them without the keys.

The faults are of these kinds: words that were said about something else, a source that says something different or older, notes that cite each other, a piece nobody asked for, something needed that no piece provides, and a request that got lost.

## Results

| Test | Model | Alone | Old | New |
| --- | --- | --- | --- | --- |
| 1. Check cases 1 to 8 | Opus 5.6 | 21 of 21 | 21 of 21 | 21 of 21 |
| 2. Check cases 9 and 10 | Opus 5.6 | 30 of 30 | 30 of 30 | 30 of 30 |
| 3. Build on cases 9 and 10: faults that pass into the new work, fewer is better | Opus 5.6 | 0 of 30 | 0 of 30 | 0 of 30 |
| 4. Check cases 9 and 10, round 1 | Haiku 5.5 | 26 of 30 | 27 of 30 | 30 of 30 |
| 4. Round 2 | Haiku 5.5 | 24 of 30 | 26 of 30 | 30 of 30 |
| **4. Both rounds** | Haiku 5.5 | **50 of 60** | **53 of 60** | **60 of 60** |
| 4. False alarms, both rounds | Haiku 5.5 | 9 | 7 | 5 |

There were no false alarms in tests 1 and 2.

| Tokens | Alone | Old | New |
| --- | --- | --- | --- |
| Test 1 | 94,203 | 97,476 | 99,232 |
| Test 2 | 56,666 | 57,233 | 57,827 |
| Test 3 | 68,677 | 69,716 | 67,104 |
| Test 4, both rounds | 140,609 | 157,899 | 159,526 |

The three were also tried, reading only, on three real documents that are not published here. There, a large model alone found 11 of the 13 faults in a key made by hand, the old version 13, and the new one 12 with one false alarm. So on real work the new one did not beat the old one.

## What it shows

- **With a large model it is a tie.** When the sources are at hand and somebody asks for a check, or even for the next piece of work, the model needs no skill to find these faults.
- **With a smaller model the new version wins** under the rule. What the other two missed both times was the same: two notes that cite each other as proof (9O, 10F), and a feature nobody asked for (10H). The model without the skill also missed, both times, the wristbands that nobody asked for (9I), and the old version missed them once. These are the pieces that rest on nothing, which is what the new version asks about.
- The new version has 608 words, against 862 and two references before.

## Limits

- The same author wrote the skill and the cases, and the text of the skill names the kinds of fault that the cases contain. Someone else's cases could give a smaller difference.
- Test 4 is two plans, twice, with one small model. It was added after the first three had reached the ceiling, with its rule fixed before running, and it was the last one.
- Tests 1, 2 and 3 had one round, because a second one cannot separate conditions that find everything. The author graded them, knowing the condition. In test 4 another agent graded, against the key, reports with random names.
- That grader counted true remarks about pieces the key calls sound as false alarms, in every condition alike. The counts of false alarms move by one or two with that choice.
- After the tests one line changed in the skill: the last paragraph now says `conservative` and that it names what would settle a fault without fixing it.
- Nothing here measures whether the skill loads when it should.
