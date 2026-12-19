"""Cross-check the single-voter strategy study independently from the Rust decisions.
Aggregate the other 16 ballots once, then add one trial ballot to their counts.
"""

import json
import subprocess
from pathlib import Path
from collections import Counter
from itertools import product, permutations


def profiles():
    with subprocess.Popen(
        ["cargo", "run", "--quiet", "--release", "--locked", "--example", "pilot"],
        stdout=subprocess.PIPE,
        text=True,
    ) as program:
        n = 0
        for line in program.stdout:
            seed, i, rows, _, _ = json.loads(line)
            if seed == 42:
                n += 1
                assert n == i and len(rows) == 17
                yield rows
        assert program.wait() == 0 and n == 10000


ref = json.loads(Path("reference/strategy.json").read_text())
C = range(3)
orders = list(permutations(C))


def elect(v):
    t = max(v)
    return v.index(t) if v.count(t) == 1 else None


def sorted_ids(L):
    return tuple(sorted(C, key=L.__getitem__, reverse=True))


tot = {m: Counter() for m in ref}


def signed(a, b):
    return (a > b) - (a < b)


for rows in profiles():
    v = tuple(rows[0])
    tail = rows[1:]
    cols = list(zip(*tail))
    scores = list(map(sum, cols))
    fives = [c.count(5) for c in cols]
    approvals = [sum(x >= 3 for x in c) for c in cols]
    first = [sum(o[0] == i for o in map(sorted_ids, tail)) for i in C]
    margins = [[sum(signed(r[i], r[j]) for r in tail) for j in C] for i in C]

    def margin(i, j, b):
        return margins[i][j] + signed(b[i], b[j])

    def star(b):
        s = [scores[i] + b[i] for i in C]
        a, d, e = sorted_ids(s)
        if s[d] == s[e]:
            tied = [i for i in C if s[i] == s[d]]
            keys = [
                (s[i], sum(margin(i, j, b) > 0 for j in tied), fives[i] + (b[i] == 5))
                for i in C
            ]
            a, d, e = sorted_ids(keys)
            if keys[d] == keys[e]:
                return None
        z = margin(a, d, b)
        if z == 0:
            z = s[a] - s[d] or (fives[a] + (b[a] == 5)) - (fives[d] + (b[d] == 5))
        return a if z > 0 else d if z < 0 else None

    def irv(b):
        f = first[:]
        f[b[0]] += 1
        i, j, k = sorted_ids(f)
        if f[i] >= 9:
            return i
        if f[j] == f[k]:
            return None
        return i if margins[i][j] + signed(b.index(j), b.index(i)) > 0 else j

    def robin(b):
        a = [-b.index(i) for i in C]
        x = [sum(margin(i, j, a) > 0 for j in C) for i in C]
        if 2 in x:
            return x.index(2)
        return elect([sum(margin(i, j, a) for j in C) for i in C])

    def app(b):
        return elect([x + y for x, y in zip(approvals, b)])

    def plu(b):
        return elect([x + (i == b[0]) for i, x in enumerate(first)])

    poll = [sum(o[0] == i for o in map(sorted_ids, tail[:5])) for i in C]
    i, j, k = sorted_ids(poll)
    a, b = (i, j) if v[i] > v[j] else (j, i)
    ranking = sorted_ids(v)
    lift = (a,) + tuple(i for i in ranking if i != a)
    new = tuple(5 if i == a else 0 if i == b else v[i] for i in C)
    for m, F, r, alt, edit in [
        (
            "Approval",
            app,
            tuple(int(s >= 3) for s in v),
            product(range(2), repeat=3),
            tuple(int(s >= 3) for s in new),
        ),
        ("Plurality", plu, ranking[:1], [(i,) for i in C], (a,)),
        ("RCV-IRV", irv, ranking, orders, lift),
        ("Ranked Robin", robin, ranking, orders, lift),
        ("STAR", star, v, product(range(6), repeat=3), new),
    ]:
        w = F(r)
        if w is None:
            continue
        t = tot[m]
        t["baseline_decided"] += 1
        if v[w] != max(v) and any(
            (x := F(row)) is not None and v[x] > v[w] for row in alt
        ):
            t["opportunity"] += 1
        if poll[j] == poll[k]:
            t["ambiguous_poll"] += 1
            continue
        if r == edit:
            t["unchanged_ballot"] += 1
            continue
        t["attempted"] += 1
        y = F(edit)
        t[
            "unresolved"
            if y is None
            else "benefit"
            if v[y] > v[w]
            else "unchanged_result"
            if w == y
            else "harm"
        ] += 1
for m, answer in ref.items():
    for k in answer:
        if not k.startswith("first"):
            assert tot[m][k] == answer[k], (m, k, tot[m], answer)
print("Confirmed 45 independent counts in strategy experiment")
