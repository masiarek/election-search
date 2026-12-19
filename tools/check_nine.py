"""Reproduce the fixed nine-voter table and the four examples in RANKED.md."""
from collections import Counter
from itertools import combinations_with_replacement, permutations
from math import factorial, prod

ORDERS = tuple("".join(p) for p in permutations("ABC"))


def leader(counts):
    first = [name for name, value in counts.items() if value == max(counts.values())]
    return first[0] if len(first) == 1 else None


def classify(ballots):
    top = Counter(dict.fromkeys("ABC", 0))
    top.update(row[0] for row in ballots)
    mat = {a + b: sum(row.index(a) < row.index(b) for row in ballots)
           for a, b in permutations("ABC", 2)}
    drop = [i for i in top if top[i] == min(top.values())]
    if max(top.values()) >= 5:
        irv = leader(top)
    elif len(drop) > 1:
        irv = None
    else:
        x, y = [c for c in "ABC" if c not in drop]
        irv = x if mat[x + y] > mat[y + x] else y
    wins = {c: sum(mat[c + d] > 4 for d in "ABC" if d != c) for c in "ABC"}
    margins = {c: sum(mat[c + d] - mat[d + c] for d in "ABC" if d != c) for c in "ABC"}
    # A tie for most wins here is always a three-way cycle.
    cw = leader(wins)
    rr = cw or leader(margins)
    status = "irv" if not irv else "rr" if not rr else "different" if irv != rr else "same"
    return status, bool(cw), mat, irv, rr


def main():
    results = [Counter() for _ in range(4)]
    for ballots in combinations_with_replacement(ORDERS, 9):
        status, cw, *_ = classify(ballots)
        weight = factorial(9) // prod(factorial(v) for v in Counter(ballots).values())
        for table, amount in zip((0, 2), (weight, 1)):
            results[table][status] += amount
            results[table + 1][status if cw or status == "irv" else "rr"] += amount
    for i, (counts, expected) in enumerate(zip(results, [
        (8_567_376, 446_040, 860_160, 204_120), (8_491_776, 154_980, 860_160, 570_780),
        (1812, 102, 64, 24), (1800, 42, 64, 96),
    ])):
        print(dict(counts))
        assert tuple(counts[k] for k in ("same", "different", "irv", "rr")) == expected
        assert sum(counts.values()) == (6 ** 9 if i < 2 else 2002)
    for groups, pairwise, simple in [
        ("ABC " * 4 + "CBA " * 3 + "BAC BCA", (5, 6, 5), True),
        ("ABC " * 4 + "CBA " * 4 + "BAC", (5, 5, 5), True),
        ("ABC " * 3 + "BAC " * 2 + "CBA " * 4, (6, 5, 5), True),
        ("ABC " * 4 + "BCA " * 4 + "CAB", (4, 8, 4), False),
    ]:
        status, cw, mat, irv, rr = classify(groups.split())
        assert (status, cw, irv, rr) == ("different", simple, "A", "B")
        assert (mat["BA"], mat["BC"], mat["AC"]) == pairwise


if __name__ == "__main__":
    main()
