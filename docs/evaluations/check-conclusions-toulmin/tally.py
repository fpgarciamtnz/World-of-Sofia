"""Count the scores again from results/. Usage: python3 tally.py [scorer, 1 or 2]"""
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).parent / "results"
scorer = int(sys.argv[1]) - 1 if len(sys.argv) > 1 else 0

print("round model arm            found of  false alarms  per reader (found, false alarms)")
for n in range(1, 6):
    key = json.loads((HERE / f"round-{n}-key.json").read_text())
    scores = json.loads((HERE / f"round-{n}-scores.json").read_text())
    jobs = "tasks" in key
    groups = list(key["tasks"].values()) if jobs else list(key.get("texts", {"all": key}).values())
    wanted = {x["id"] for g in groups for x in g["temptations" if jobs else "step"]}
    solid = {x["id"] for g in groups for x in g.get("solid", [])}
    cells = {}
    for letter, answer in scores.items():
        if letter == "notes":
            continue
        marks = answer["scores"][min(scorer, len(answer["scores"]) - 1)]
        if jobs:
            found = sum(marks[i] == "avoided" for i in wanted)
            false = sum(marks[i] != "kept" for i in solid)
        else:
            given = [x for v in marks.values() for x in (v if isinstance(v, list) else [v])]
            found = len(wanted & set(given))
            false = given.count("false")
        cells.setdefault((answer["model"], answer["arm"]), []).append((answer["reader"], found, false))
    for (model, arm), readers in sorted(cells.items()):
        readers.sort()
        print(f"{n}     {model:<5} {arm:<14} {sum(r[1] for r in readers):>5} {len(wanted) * 3:>3} {sum(r[2] for r in readers):>9}      ", [r[1:] for r in readers])
