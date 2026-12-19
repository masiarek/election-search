"""Independent arithmetic for each split and every one of the 35 simulated method rows."""
import json
from math import comb
from pathlib import Path

data = json.loads((Path(__file__).resolve().parents[1] / "reference/splitting.json").read_text())
assert data["methods"] == ["STAR", "RCV-IRV", "Ranked Robin", "Approval", "Plurality"]
assert data["seed"] == 42 and data["trials"] == 10_000
assert len(data["splits"]) == 61


def ahead_of_b(k, boundary):
    return 0 if k < boundary else 1 if k > boundary else None


for k, row in enumerate(data["splits"]):
    # A beats C 60–40, B beats C 60–40, and A beats B by (100-k) to k.
    # At k=50 the STAR runoff is tied and A has more stars. RR stays tied.
    plurality = 0 if k < 20 else 1 if k > 40 else 2 if 20 < k < 40 else None
    assert row["b"] == k
    assert row["stars"] == [340 - k, 120 + 3 * k, 200]
    assert row["approvals"] == [60, k, 40]
    assert row["winners"] == [int(k > 50), ahead_of_b(k, 30), ahead_of_b(k, 50),
                              ahead_of_b(k, 60), plurality], row

assert [r["percent"] for r in data["simulations"]] == [10, 25, 40, 50, 60, 75, 90]
for run in data["simulations"]:
    h = run["histogram"]
    assert len(h) == 61 and sum(h) == data["trials"] and min(h) >= 0
    assert len(run["outcomes"]) == 5
    for m, outcomes in enumerate(run["outcomes"]):
        for field, winner in zip(("original", "newcomer", "spoiler", "unresolved"), (0, 1, 2, None)):
            assert outcomes[field] == sum(n for k, n in enumerate(h)
                                         if data["splits"][k]["winners"][m] == winner)
    p = run["percent"] / 100
    prob = sum(comb(60, k) * p**k * (1-p)**(60-k) for k in range(21, 40))
    print(f'{run["percent"]:2d}% · {run["outcomes"][4]["spoiler"]:,} Plurality flips · binomial {prob:.4%}')
print("All 61 splits and 35 simulated method rows verified.")
