"""Measure how often each method misses the Condorcet winner as the field grows.

python3 -B tools/spatial.py [binary]          Rerun every study with the release client and the
                                              spatial example (several minutes), save
                                              reference/spatial.json and rewrite the tables between
                                              the markers in SPATIAL.md. Build both first:
                                              cargo build --release --locked --bin election-search --example spatial
python3 -B tools/spatial.py --check [binary]  Rerun three quick cells, compare them with the saved
                                              data, and check that SPATIAL.md shows the saved data.
python3 -B tools/spatial.py --render          Rewrite the SPATIAL.md tables from the saved data.
"""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "reference/spatial.json"
PAGE = ROOT / "SPATIAL.md"
METHODS = ["STAR", "RCV-IRV", "Ranked Robin", "Approval", "Plurality"]
FLAGS = ["star", "rcv-irv", "rr", "approval", "plurality"]
FIELDS = list(range(3, 11))
SEED = 42
STUDIES = {
    "spatial": dict(model="spatial", voters=101, trials=100_000, candidates=FIELDS, methods=[0, 1, 2, 3, 4]),
    "uniform": dict(model="strict-stars", voters=101, trials=100_000, candidates=[3, 4, 5, 6], methods=[0, 1, 2, 3, 4]),
    "spatial-1001": dict(model="spatial", voters=1001, trials=100_000, candidates=FIELDS, methods=[0, 1, 2, 3, 4]),
    "spatial-10001": dict(model="spatial", voters=10001, trials=10_000, candidates=FIELDS, methods=[1]),
}
CHECKS = [("spatial", 3, 1), ("spatial", 3, 2), ("uniform", 3, 0)]


def args(study, candidates, method):
    s = STUDIES[study]
    return ["simulate", "--model", s["model"], "--candidates", str(candidates), "--voters", str(s["voters"]),
            "--trials", str(s["trials"]), "--seed", str(SEED), "--event", "condorcet-miss",
            "--method", FLAGS[method], "--examples", "0"]


def measure(binary, study, candidates, method, threads=0):
    """threads=0 lets the client use every core."""
    out = subprocess.run([binary, *args(study, candidates, method), "--threads", str(threads), "--json"], check=True,
                         capture_output=True, text=True).stdout
    r = json.loads(out)
    assert r["generator"] == "splitmix64-v1" and r["plan"]["pair"][0] == method
    sel = r["selected"]
    return dict(candidates=candidates, method=METHODS[method], hits=sel["hits"], eligible=sel["eligible"],
                percent=sel["percent"], wilson95=sel["wilson95"], reasons=r["reasons"])


def collect(binary):
    jobs = [(k, c, m) for k, s in STUDIES.items() for c in s["candidates"] for m in s["methods"]]
    # The slowest cells first, so the pool finishes together.
    order = sorted(jobs, key=lambda j: -STUDIES[j[0]]["voters"] * STUDIES[j[0]]["trials"] * j[1])
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 2) as pool:
        # The pool already runs one cell per core, so each cell gets one thread.
        done = dict(zip(order, pool.map(lambda j: measure(binary, *j, threads=1), order)))
    studies = {}
    for key, s in STUDIES.items():
        command = " ".join(args(key, "N", 0)).replace("--method star", "--method M")
        studies[key] = {"model": s["model"], "voters": s["voters"], "trials": s["trials"], "seed": SEED,
                        "command": "election-search " + command,
                        "cells": [done[j] for j in jobs if j[0] == key]}
    example = Path(binary).parent / "examples/spatial"
    why = json.loads(subprocess.run([str(example)], check=True, capture_output=True, text=True).stdout)
    return {"question": "How often does each method miss the Condorcet winner?",
            "event": "condorcet-miss", "generator": "splitmix64-v1", "studies": studies,
            "why": {"command": "cargo run --release --locked --example spatial", "sizes": why}}


def consistent(data):
    """The example's totals must equal the client's for the same trials."""
    for name, study in STUDIES.items():
        measured = data["studies"][name]["cells"]
        assert [(c["candidates"], c["method"]) for c in measured] == [
            (n, METHODS[m]) for n in study["candidates"] for m in study["methods"]
        ], name
    assert [s["candidates"] for s in data["why"]["sizes"]] == FIELDS
    cells = {(c["candidates"], c["method"]): c for c in data["studies"]["spatial"]["cells"]}
    for size in data["why"]["sizes"]:
        for key, method in [("star", "STAR"), ("irv", "RCV-IRV")]:
            c, d = cells[size["candidates"], method], size[key]
            assert (d["missed"], d["decided"]) == (c["hits"], c["eligible"]), (size["candidates"], method)
        star = size["star"]
        assert star["missed"] == star["not_finalist"] + star["lost_runoff"]


def num(x):
    return f"{x:,}"


def pct(x):
    return f"{x:.2f}%"


def cell(c):
    if not c["eligible"]:
        return "no eligible elections"
    return f'{pct(c["percent"])} ({num(c["hits"])} of {num(c["eligible"])})'


def interval(c):
    # Three decimals near zero, so an upper bound such as 0.004% does not print as 0.00%.
    return " to ".join(f"{x:.3f}%" if 0 < x < 0.1 else pct(x) for x in c["wilson95"])


def left_out(c):
    reasons = {"first method unresolved": "tie unresolved", "no Condorcet winner": "no Condorcet winner"}
    return ", ".join(f"{num(n)} {reasons.get(why, why)}" for why, n in sorted(c["reasons"].items())) or "none"


def field_link(n):
    page = "FIELD_EXAMPLES" if n < 6 else "SIX_CANDIDATES" if n == 6 else "ABOVE_SIX"
    return f"[{n}]({page}.md#{n}-candidates)"


def grid(study, fields):
    cells = {(c["candidates"], c["method"]): c for c in study["cells"]}
    rows = ["| Candidates | " + " | ".join(METHODS) + " |", "| ---: |" + " ---: |" * len(METHODS)]
    for n in fields:
        rows.append(f"| {field_link(n)} | " + " | ".join(cell(cells[n, m]) for m in METHODS) + " |")
    return rows


def tables(data):
    s = data["studies"]
    out = {"headline": grid(s["spatial"], FIELDS)}
    full = ["| Candidates | Method | Missed | Eligible | Rate | 95% interval | Left out |",
            "| ---: | --- | ---: | ---: | ---: | --- | --- |"]
    for c in s["spatial"]["cells"]:
        full.append(f'| {field_link(c["candidates"])} | {c["method"]} | {num(c["hits"])} | {num(c["eligible"])} | '
                    f'{pct(c["percent"])} | {interval(c)} | {left_out(c)} |')
    out["full"] = full
    out["uniform"] = grid(s["uniform"], [3, 4, 5, 6])
    uniform_left = ["| Candidates | Elections with no Condorcet winner |", "| ---: | ---: |"]
    for n in [3, 4, 5, 6]:
        # Ranked Robin elects a Condorcet winner whenever one exists, so it leaves out exactly the rest.
        c = next(c for c in s["uniform"]["cells"] if c["candidates"] == n and c["method"] == "Ranked Robin")
        k = s["uniform"]["trials"] - c["eligible"]
        uniform_left.append(f'| {n} | {num(k)} of {num(s["uniform"]["trials"])} ({pct(100 * k / s["uniform"]["trials"])}) |')
    out["cycles"] = uniform_left
    out["voters-1001"] = grid(s["spatial-1001"], FIELDS)
    irv = ["| Candidates | Voters | Missed | Eligible | Rate | 95% interval | Left out |",
           "| ---: | ---: | ---: | ---: | ---: | --- | --- |"]
    for n in FIELDS:
        for key in ["spatial", "spatial-1001", "spatial-10001"]:
            c = next(c for c in s[key]["cells"] if c["candidates"] == n and c["method"] == "RCV-IRV")
            irv.append(f'| {n} | {num(s[key]["voters"])} | {num(c["hits"])} | {num(c["eligible"])} | '
                       f'{pct(c["percent"])} | {interval(c)} | {left_out(c)} of {num(s[key]["trials"])} |')
    out["irv-voters"] = irv
    star = ["| Candidates | STAR misses | Winner not a finalist | Winner lost the runoff | Lost only on a tiebreak | "
            "Equal-star ballots in those runoffs | In all runoffs |", "| ---: |" + " ---: |" * 6]
    rcv = ["| Candidates | RCV-IRV misses | Winner out in round 1 | Winner out with three candidates left |",
           "| ---: |" + " ---: |" * 3]
    v = s["spatial"]["voters"]
    for size in data["why"]["sizes"]:
        n, st, ir = size["candidates"], size["star"], size["irv"]
        lost = st["lost_runoff"]
        star.append(f'| {n} | {num(st["missed"])} | {num(st["not_finalist"])} | {num(lost)} | {num(st["lost_on_tiebreak"])} | '
                    f'{pct(100 * st["equal_in_lost"] / (v * lost)) if lost else "—"} | '
                    f'{pct(100 * st["equal_in_all"] / (v * st["runoffs"]))} |')
        share = lambda k: f'{num(ir[k])} ({pct(100 * ir[k] / ir["missed"])})'
        rcv.append(f'| {n} | {num(ir["missed"])} | {share("out_first_round")} | {share("out_three_left")} |')
    out["why-star"] = star
    out["why-irv"] = rcv
    return {k: "\n".join(v) for k, v in out.items()}


def block(name):
    return re.compile(rf"(<!-- spatial:{name} -->\n).*?(\n<!-- /spatial:{name} -->)", re.S)


def render(page, data):
    for name, table in tables(data).items():
        page, k = block(name).subn(lambda m: m[1] + table + m[2], page)
        assert k == 1, f"SPATIAL.md needs one {name} block"
    return page


def check_center_squeeze(binary):
    """Keep the lesson, downloadable input and the four BV2317 races in sync."""
    path = ROOT / "reference/spatial-1102.json"
    plan = [binary, "simulate", "--model", "spatial", "--seed", str(SEED), "--voters", "9",
            "--candidates", "3", "--trials", "10000", "--event", "condorcet-miss", "--method", "rcv-irv"]
    study = json.loads(subprocess.check_output([*plan, "--examples", "0", "--json"]))
    assert (study["selected"]["hits"], study["selected"]["eligible"]) == (1598, 9594)
    profile = json.loads(subprocess.check_output([*plan, "--trial", "1102", "--json"]))
    assert profile == json.loads(path.read_text())
    result = json.loads(subprocess.check_output([binary, "count", path, "--cutoff", "3", "--json"]))
    assert result["rounds"] == [[4, 2, 3], [6, None, 3]]
    assert result["pairs"] == [[0, 4, 6], [5, 0, 6], [3, 3, 0]]
    assert result["stars"] == [28, 29, 15] and result["runoff"] == [5, 4, 0]
    assert result["approvals"] == [6, 6, 3] and result["decisions"][3]["winner"] is None
    bv = json.loads((ROOT / "reference/bv/profiles.json").read_text())["BV2317"]
    scores = Counter(",".join(map(str, row)) for row in profile["rows"])
    ranks = Counter(">".join("ABC"[i] for i in row) for row in profile["rankings"])
    first = Counter(",".join(str(int(i == row[0])) for i in range(3)) for row in profile["rankings"])
    star, irv, robin, plurality = bv["races"]
    assert Counter(star["ballots"][1:]) == scores
    assert irv["ballots"] == robin["ballots"] == [f"{n}:{order}" for order, n in sorted(ranks.items())]
    assert Counter(plurality["ballots"][1:]) == first
    for race, method in zip(bv["races"], (0, 1, 2, 4)):
        assert race["winner"] == "ABC"[result["decisions"][method]["winner"]]


def main():
    check = "--check" in sys.argv
    rest = [a for a in sys.argv[1:] if a not in ("--check", "--render")]
    binary = rest[0] if rest else str(ROOT / "target/release/election-search")
    if "--render" in sys.argv:
        data = json.loads(DATA.read_text())
        consistent(data)
        PAGE.write_text(render(PAGE.read_text(), data))
        print("Rewrote the SPATIAL.md tables from reference/spatial.json.")
        return
    if check:
        check_center_squeeze(binary)
        data = json.loads(DATA.read_text())
        consistent(data)
        for key, n, m in CHECKS:
            saved = next(c for c in data["studies"][key]["cells"] if c["candidates"] == n and c["method"] == METHODS[m])
            again = measure(binary, key, n, m)
            assert again == saved, (key, n, METHODS[m], again, saved)
        assert PAGE.read_text() == render(PAGE.read_text(), data), "SPATIAL.md tables differ from reference/spatial.json"
        print(f"Reproduced {len(CHECKS)} study cells, the nine-voter rate and BV2317. The study tables match.")
        return
    data = collect(binary)
    consistent(data)
    DATA.write_text(json.dumps(data, indent=1) + "\n")
    PAGE.write_text(render(PAGE.read_text(), data))
    cells = sum(len(s["cells"]) for s in data["studies"].values())
    print(f"Spatial study: measured {cells} cells and rewrote the SPATIAL.md tables.")


if __name__ == "__main__":
    main()
