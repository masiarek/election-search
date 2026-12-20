"""Measure how often each voter model produces an election with no Condorcet winner.

python3 -B tools/models.py [binary]          Rerun every study with the release client (several
                                             minutes), save reference/models.json and rewrite the
                                             tables between the markers in MODELS.md. Build first:
                                             cargo build --release --locked --bin election-search
python3 -B tools/models.py --check [binary]  Rerun three quick cells, compare them with the saved
                                             data, and check that MODELS.md shows the saved data.
python3 -B tools/models.py --render          Rewrite the MODELS.md tables from the saved data.

Ranked Robin elects a Condorcet winner whenever one exists, so a Ranked Robin study with
--event condorcet-miss is eligible exactly when there is one. Its left-out elections are the
elections with no Condorcet winner. With an odd number of voters and strict rankings no
one-on-one contest can tie, so each of them is a majority cycle.
"""
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import re
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from spatial import FIELDS, FLAGS, METHODS, SEED, interval, left_out, num, pct  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "reference/models.json"
PAGE = ROOT / "MODELS.md"
MODELS = {
    "rankings": "Rankings only",
    "strict-stars": "Distinct stars",
    "spatial": "Voters on a line",
    "map": "One group on a map",
    "clustered": "Groups on a map",
}
RR = 2
STUDIES = {
    "cycles": dict(voters=101, trials=100_000, models=list(MODELS), methods=[RR]),
    "cycles-1001": dict(voters=1001, trials=100_000, models=["rankings", "spatial", "map", "clustered"], methods=[RR]),
    "clustered": dict(voters=101, trials=100_000, models=["clustered"], methods=[0, 1, 2, 3, 4]),
}
CHECKS = [("cycles", "clustered", 3, RR), ("cycles", "map", 4, RR), ("clustered", "clustered", 5, 0)]


def sizes(model):
    return [n for n in FIELDS if model != "strict-stars" or n <= 6]


def args(study, model, candidates, method):
    s = STUDIES[study]
    return ["simulate", "--model", model, "--candidates", str(candidates), "--voters", str(s["voters"]),
            "--trials", str(s["trials"]), "--seed", str(SEED), "--event", "condorcet-miss",
            "--method", FLAGS[method], "--examples", "0"]


def measure(binary, study, model, candidates, method, threads=0):
    """threads=0 lets the client use every core."""
    out = subprocess.run([binary, *args(study, model, candidates, method), "--threads", str(threads), "--json"],
                         check=True, capture_output=True, text=True).stdout
    r = json.loads(out)
    assert r["generator"] == "splitmix64-v1" and r["plan"]["pair"][0] == method and r["plan"]["model"] == model
    sel = r["selected"]
    return dict(model=model, candidates=candidates, method=METHODS[method], hits=sel["hits"],
                eligible=sel["eligible"], trials=r["plan"]["trials"], percent=sel["percent"],
                wilson95=sel["wilson95"], reasons=r["reasons"])


def jobs():
    return [(k, m, n, x) for k, s in STUDIES.items() for m in s["models"] for n in sizes(m) for x in s["methods"]]


def collect(binary):
    todo = jobs()
    order = sorted(todo, key=lambda j: -STUDIES[j[0]]["voters"] * STUDIES[j[0]]["trials"] * j[2])
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 2) as pool:
        done = dict(zip(order, pool.map(lambda j: measure(binary, *j, threads=1), order)))
    studies = {}
    for key, s in STUDIES.items():
        command = " ".join(args(key, "MODEL", "N", s["methods"][0]))
        studies[key] = {"voters": s["voters"], "trials": s["trials"], "seed": SEED,
                        "command": "election-search " + command,
                        "cells": [done[j] for j in todo if j[0] == key]}
    return {"question": "How often does an election have no Condorcet winner, and who misses one?",
            "event": "condorcet-miss", "generator": "splitmix64-v1", "studies": studies}


def consistent(data):
    for key in STUDIES:
        measured = data["studies"][key]["cells"]
        assert [(c["model"], c["candidates"], c["method"]) for c in measured] == [
            (m, n, METHODS[x]) for k, m, n, x in jobs() if k == key], key
    # Ranked Robin never misses a Condorcet winner, and leaves out only elections without one.
    for c in data["studies"]["cycles"]["cells"] + data["studies"]["cycles-1001"]["cells"]:
        assert c["hits"] == 0, c
        assert set(c["reasons"]) <= {"no Condorcet winner", "first method unresolved"}, c
        assert sum(c["reasons"].values()) == c["trials"] - c["eligible"], c
    # The two studies of groups on a map share their Ranked Robin cells.
    same = {(c["candidates"]): c for c in data["studies"]["cycles"]["cells"] if c["model"] == "clustered"}
    for c in data["studies"]["clustered"]["cells"]:
        if c["method"] == "Ranked Robin":
            assert c == same[c["candidates"]]


def cycle(c):
    k = c["trials"] - c["eligible"]
    return f'{pct(100 * k / c["trials"])} ({num(k)} of {num(c["trials"])})'


def cycle_grid(study):
    cells = {(c["model"], c["candidates"]): c for c in study["cells"]}
    models = list(dict.fromkeys(c["model"] for c in study["cells"]))
    rows = ["| Candidates | " + " | ".join(MODELS[m] for m in models) + " |", "| ---: |" + " ---: |" * len(models)]
    for n in FIELDS:
        rows.append(f"| {n} | " + " | ".join(cycle(cells[m, n]) if (m, n) in cells else "six at most"
                                          for m in models) + " |")
    return rows


def tables(data):
    s = data["studies"]
    out = {"cycles": cycle_grid(s["cycles"]), "cycles-1001": cycle_grid(s["cycles-1001"])}
    cells = {(c["candidates"], c["method"]): c for c in s["clustered"]["cells"]}
    grid = ["| Candidates | " + " | ".join(METHODS) + " |", "| ---: |" + " ---: |" * len(METHODS)]
    for n in FIELDS:
        grid.append(f"| {n} | " + " | ".join(
            f'{pct(c["percent"])} ({num(c["hits"])} of {num(c["eligible"])})' if (c := cells[n, m])["eligible"]
            else "no eligible elections" for m in METHODS) + " |")
    out["misses"] = grid
    full = ["| Candidates | Method | Missed | Eligible | Rate | 95% interval | Left out |",
            "| ---: | --- | ---: | ---: | ---: | --- | --- |"]
    for c in s["clustered"]["cells"]:
        full.append(f'| {c["candidates"]} | {c["method"]} | {num(c["hits"])} | {num(c["eligible"])} | '
                    f'{pct(c["percent"])} | {interval(c)} | {left_out(c)} |')
    out["full"] = full
    return {k: "\n".join(v) for k, v in out.items()}


def block(name):
    return re.compile(rf"(<!-- models:{name} -->\n).*?(\n<!-- /models:{name} -->)", re.S)


def render(page, data):
    for name, table in tables(data).items():
        page, k = block(name).subn(lambda m: m[1] + table + m[2], page)
        assert k == 1, f"MODELS.md needs one {name} block"
    return page


def main():
    check = "--check" in sys.argv
    rest = [a for a in sys.argv[1:] if a not in ("--check", "--render")]
    binary = rest[0] if rest else str(ROOT / "target/release/election-search")
    if "--render" in sys.argv:
        data = json.loads(DATA.read_text())
        consistent(data)
        PAGE.write_text(render(PAGE.read_text(), data))
        print("Rewrote the MODELS.md tables from reference/models.json.")
        return
    if check:
        data = json.loads(DATA.read_text())
        consistent(data)
        for key, model, n, m in CHECKS:
            saved = next(c for c in data["studies"][key]["cells"]
                         if (c["model"], c["candidates"], c["method"]) == (model, n, METHODS[m]))
            again = measure(binary, key, model, n, m)
            assert again == saved, (key, model, n, METHODS[m], again, saved)
        assert PAGE.read_text() == render(PAGE.read_text(), data), "MODELS.md tables differ from reference/models.json"
        print(f"Reproduced {len(CHECKS)} voter-model cells. The MODELS.md tables match.")
        return
    data = collect(binary)
    consistent(data)
    DATA.write_text(json.dumps(data, indent=1) + "\n")
    PAGE.write_text(render(PAGE.read_text(), data))
    cells = sum(len(s["cells"]) for s in data["studies"].values())
    print(f"Voter models: measured {cells} cells and rewrote the MODELS.md tables.")


if __name__ == "__main__":
    main()
