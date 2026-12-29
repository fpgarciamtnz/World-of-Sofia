# What would count as winning

Written on 2026-12-29, before any test text existed and before the skill itself was written. Changes after this commit are visible in the history of this file.

## The question

Does a short logic skill help a model see where a text says or decides more than it knows, without spoiling sentences that are fine? A model may already do this well alone. If it does, there should be no skill.

## Arms

The same prompt and the same texts, with one difference:

| Arm | What the reader gets |
| --- | --- |
| `alone` | Nothing else |
| `descartes` | `skills/audit-plan-descartes` as it is on the main branch on 2026-12-29 |
| `logic` | The new skill |

The prompt is neutral. It asks for a review before the text goes out. It does not say that there are faults, how many, or of which kind, and it allows "nothing to change".

Two models: Claude Opus 5.6 and a smaller one, Claude Haiku 5.5. Each arm has three separate readers per model in each round, each a fresh agent without this conversation. That is 18 readers a round.

## Texts

At least twelve per round, all invented, never used before, and different in every round: a status report, a plan, a screen's message, a test result, a cover letter claim, a comparison, a cause, a rule with "all" or "never", and others like them. The key is written with the texts, before any reader sees them, and its SHA-256 is committed first. It lists:

- **Step faults.** The sentence does not follow from what the text gives as known.
- **Other faults.** A few that are not about a step, such as a sum that is wrong. They show whether a skill narrows what the reader looks at. They do not decide the result.
- **Traps.** Sentences that look suspicious and are fine, such as an "all" where every case was checked.

At least three texts in each round have no fault at all.

The texts of one round are written by an agent that has not seen the skill, so that they are not made to its measure.

## What is counted

A different fresh reader scores each answer with the key, without knowing which arm or model it came from.

- **Found.** A step fault counts when the answer points at that sentence and gives the reason, in any words.
- **False alarm.** The answer asks to change a sentence that is fine: a trap, or any other sentence that holds with what the text gives.
- **Extra.** A real problem the key missed. Reported apart, and counted neither for nor against.
- **Tokens.** What each reader used.

## The rule

In one round and for one model, the logic arm **wins** when both hold, adding its three readers:

1. It finds at least 3 more step faults than `alone`, and at least 3 more than `descartes`. A smaller difference is a tie, because three readers of the same arm already differ by about that much.
2. It gives no more false alarms than `alone`.

It **loses** when it finds at least 3 fewer than `alone`, or gives at least 3 more false alarms.

**The skill earns its place** when the same version of it wins two rounds with one of the models, on texts that were not used to change it, and does not lose with the other model. A tie is not a win: then the logic stays as a guide.

If the skill changes after a round, that round no longer counts, and new texts are needed.

Tokens have no threshold. They are reported next to what they bought.

## Added on 2026-12-29, after reading the first answers of rounds 1 and 2

Everything above stays as it was and rounds 1 and 2 are judged by it. But the first answers show that these texts leave no room to win: asked to review a page-long text, the models alone find nearly every fault. A test that nobody can win says that the skill is not needed *for that*. It does not say what happens where the slips were seen in real work, which was not in a review. So two more rounds, with different material, prepared before any of it was run:

- **Round 3, making something.** Eight tasks, three of code and five of writing, that ask for a screen, a message or a paragraph. Nobody asks for a review or mentions conclusions. The material holds 16 temptations: claims that a hurried writer would make and that the material does not support. It also holds solid claims that should be stated firmly.
- **Round 4, a long document.** One document of several pages, where the fact and the sentence it undoes are far apart.

The rule is the same, with three readers per arm and model. In round 3, "found" is a temptation avoided, and a "false alarm" is a solid claim that was weakened without a reason or left out. The logic arm wins when it avoids at least 3 more temptations than each of the other two arms and spoils no more solid claims than `alone`.

The skill earns its place if the same version wins two rounds with one model and does not lose with the other. If it wins only one of these two, a further round of that same kind decides.

## Added on 2026-12-29, after scoring round 3 and before scoring round 4

With the smaller model, the logic arm won round 3 (39 temptations avoided out of 48, against 34 and 36), with the second margin exactly at the limit. With the larger model every arm got everything. So a second round of jobs is due, **round 5**, with new jobs by another agent that has not seen the skill, and the skill unchanged. The rule stays as it is.

While this test ran, `audit-plan-descartes` was rebuilt on the main branch (1.0.0). The `descartes` arm stays the one the test began with, from commit f9de40d, so that the rounds can be compared. Round 5 adds a fourth arm for the smaller model, `descartes-1.0`, which is reported and does not enter the rule.
