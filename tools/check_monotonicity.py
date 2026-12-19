"""Exact reference calculation for the fixed three-name examples in MONOTONICITY.md."""
from collections import Counter
from itertools import combinations_with_replacement, permutations
from math import factorial, prod

ORDERS = tuple("".join(p) for p in permutations("ABC"))


def winner(profile):
    tallies = {c: sum(k for row, k in zip(ORDERS, profile) if row[0] == c) for c in "ABC"}
    if max(tallies.values()) * 2 > sum(profile):
        return max(tallies, key=tallies.get)
    last = min(tallies.values())
    if list(tallies.values()).count(last) > 1:
        return None
    drop = min(tallies, key=tallies.get)
    for row, k in zip(ORDERS, profile):
        if row[0] == drop:
            tallies[row[1]] += k
    del tallies[drop]
    return max(tallies, key=tallies.get) if len(set(tallies.values())) == 2 else None


def tally(n):
    # Each node records counts for ABC, ACB, BAC, BCA, CAB, CBA.
    winners = {}
    for rows in combinations_with_replacement(range(6), n):
        p = tuple(rows.count(i) for i in range(6))
        winners[p] = winner(p)
    up, down = set(), set()
    for x in "ABC":
        edges = {}
        for i, row in enumerate(ORDERS):
            k = row.index(x)
            if k:
                raised = row[:k-1] + x + row[k-1] + row[k+1:]
                edges[i] = ORDERS.index(raised)
        # Raising x one place decreases its sum of rank positions by one.
        cost = tuple(row.index(x) for row in ORDERS)
        ordered = sorted(winners, key=lambda p: sum(a*b for a, b in zip(p, cost)))
        can_lose = {p for p, w in winners.items() if w and w != x}
        can_win = {p for p, w in winners.items() if w == x}
        for p in ordered:
            for i, j in edges.items():
                if p[i]:
                    q = list(p)
                    q[i] -= 1
                    q[j] += 1
                    if tuple(q) in can_lose:
                        can_lose.add(p)
                        break
        for p in reversed(ordered):
            for i, j in edges.items():
                if p[j]:
                    q = list(p)
                    q[j] -= 1
                    q[i] += 1
                    if tuple(q) in can_win:
                        can_win.add(p)
                        break
        # Only the two endpoints are elections. Intermediate nodes can be tied.
        up.update(p for p in can_lose if winners[p] == x)
        down.update(p for p in can_win if winners[p] and winners[p] != x)
    counts = Counter()
    for p, w in winners.items():
        label = "tie" if not w else ("both" if p in up and p in down
                                     else "up" if p in up else "down" if p in down else "neither")
        counts[label] += factorial(n) // prod(factorial(k) for k in p)
    assert sum(counts.values()) == 6 ** n
    eligible = 6 ** n - counts["tie"]
    print(n, dict(counts), "eligible", eligible)
    for k in ("up", "down"):
        print(k, (counts[k] + counts["both"]), (counts[k] + counts["both"]) * 100 / eligible)
    return counts


if __name__ == "__main__":
    assert tally(9) == {"neither": 9217536, "tie": 860160}
    assert tally(17) == {"neither": 14154065748864, "down": 72631278720,
                         "up": 772851695616, "tie": 1927110721536}
    assert winner((6, 0, 2, 4, 5, 0)) == "A"
    assert winner((8, 0, 0, 4, 5, 0)) == "C"
