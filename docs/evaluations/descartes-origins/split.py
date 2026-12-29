"""Unpack the cases into one folder each, without their keys: python3 split.py <target folder>"""
import pathlib, re, sys
here, out = pathlib.Path(__file__).parent / "cases", pathlib.Path(sys.argv[1])
for case in sorted(here.glob("*.txt")):
    parts = re.split(r"^=== (.+)$\n", case.read_text(), flags=re.M)[1:]
    for name, body in zip(parts[::2], parts[1::2]):
        if name in ("KEY", "END"):
            continue
        path = out / case.stem / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(body)
