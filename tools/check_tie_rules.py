"""Check the settled-ties study against the published counts and its table."""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / "reference/tie_rules.json").read_text())
base = json.loads((ROOT / "reference/benchmarks.json").read_text())
published = {(c["candidates"], c["voters"]): c["models"] for c in base["cells"]}
assert (data["seed"], data["trials"]) == (base["seed"], base["trials"]) == (42, 10_000)
rows = {}
for cell in data["cells"]:
    n, v = cell["candidates"], cell["voters"]
    for model, r in cell["models"].items():
        rows[model, v, n] = r
        # Same voters and same tie-free results as the published study.
        old = published[n, v][model]
        assert (r["both_decided"], r["decided_different"]) == (old["both"], old["different"])
        assert r["ranked"] == r["decided_different"] + r["left_out_different"]
        if model == "strict-stars":
            assert r["ranked"] == r["each"] == r["shared"]
assert len(rows) == 7 * (4 + 8 + 8)

# With every tie settled, each larger field disagrees more often.
steps = [(k, r, up) for k, r in rows.items() if (up := rows.get((k[0], k[1], k[2] + 1)))]
assert len(steps) == 119
assert all(up["ranked"] > r["ranked"] for _, r, up in steps)
# The two equal-vote rules rise too, apart from one step inside its sampling error.
flat = [(rule, k) for rule in ("each", "shared") for k, r, up in steps if up[rule] <= r[rule]]
assert flat == [("each", ("spatial", 3, 9))], flat
r = rows["strict-stars", 5, 6]
assert f"{data['trials'] - r['both_decided']:,} of 10,000" in (ROOT / "CANDIDATE_COUNT.md").read_text()

text = (ROOT / "CANDIDATE_COUNT.md").read_text()


def table(heading):
    part = text.split(f"### {heading}\n")[1].split("\n#")[0]
    return [[float(x) for x in re.findall(r"\d+(?:\.\d+)?", line)]
            for line in part.splitlines() if re.match(r"\| \d", line)]


def pct(a, b=10_000):
    return round(100 * a / b + 1e-9, 1)


for v, *got in table("The dip at five voters disappears"):
    want = []
    for n in range(3, 7):
        r = rows["strict-stars", v, n]
        want += [pct(r["decided_different"], r["both_decided"]), pct(r["ranked"])]
    assert got == want, (v, got, want)
for n, *got in table("How should equal stars count?"):
    r = rows["seeded-stars", 101, n]
    assert got == [pct(r[k]) for k in ("ranked", "each", "shared")], (n, got)
print("Settled-ties study: 140 settings match the published counts.")
