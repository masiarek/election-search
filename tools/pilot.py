"""Fixed, synthetic worked study for the proposal. Run with CPython 3.13."""
import json
import subprocess
from collections import Counter
from itertools import combinations
from pathlib import Path

METHODS = ["STAR", "RCV-IRV", "Ranked Robin", "Approval", "Plurality"]
TRIALS = 10_000
VOTERS = 17
DEST = Path(__file__).resolve().parents[1] / "reference" / "pilot.json"


def best(group, value):
    target = max(value[c] for c in group)
    return [c for c in group if value[c] == target]


def unique(group):
    return group[0] if len(group) == 1 else None


def count(rows):
    # With 17 voters and strict scores, pairwise draws are impossible.
    names = list("ABCDE"[:len(rows[0])])
    cols = dict(zip(names, zip(*rows)))
    ranks = [sorted(names, key=dict(zip(names, r)).get, reverse=True) for r in rows]
    stars = {c: sum(cols[c]) for c in names}
    approval = {c: sum(s >= 3 for s in cols[c]) for c in names}
    pair = {c: {d: sum(x > y for x, y in zip(cols[c], cols[d])) for d in names if c != d}
            for c in names}
    assert all(pair[c][d] + pair[d][c] == VOTERS for c, d in combinations(names, 2))
    half = VOTERS // 2

    def victories(group):
        return {c: sum(pair[c][d] > half for d in group if d != c) for c in group}

    # Resolve only a group spanning the second finalist cutoff.
    threshold = sorted(stars.values())[-2]
    slots = [c for c in names if stars[c] > threshold]
    tied = [c for c in names if stars[c] == threshold]
    selection = "clear"
    for step in ("matchups", "fives"):
        if len(slots) + len(tied) == 2:
            break
        selection = step
        value = victories(tied) if step == "matchups" else {c: cols[c].count(5) for c in tied}
        cutoff = sorted((value[c] for c in tied), reverse=True)[1 - len(slots)]
        slots.extend(c for c in tied if value[c] > cutoff)
        tied = [c for c in tied if value[c] == cutoff]
    star = None
    runoff = {}
    if len(slots) + len(tied) == 2:
        a, b = slots + tied
        runoff = {a: pair[a][b], b: pair[b][a]}
        star = max(runoff, key=runoff.get)
    else:
        selection = "unresolved"
    leader = unique(best(names, stars))

    rounds = []
    active = set(names)
    while True:
        top = dict.fromkeys(sorted(active), 0)
        for row in ranks:
            top[next(c for c in row if c in active)] += 1
        assert sum(top.values()) == VOTERS
        rounds.append(top)
        if max(top.values()) > half:
            irv = max(top, key=top.get)
            break
        last = unique([c for c in active if top[c] == min(top.values())])
        if last is None:
            irv = None
            break
        active.remove(last)

    wins = victories(names)
    leaders = best(names, wins)
    rr_trace = [wins]
    for field in (leaders, names):
        if len(leaders) == 1:
            break
        sums = {c: sum(pair[c][d] - pair[d][c] for d in field if c != d) for c in leaders}
        rr_trace.append(sums)
        leaders = best(leaders, sums)
    rr = unique(leaders)
    plural = unique(best(names, rounds[0]))
    elected = [star, irv, rr, unique(best(names, approval)), plural]
    return dict(winners=elected, stars=stars, selection=selection, runoff=runoff,
                rounds=rounds, robin=rr_trace, approvals=approval, pair=pair, leader=leader,
                condorcet=rr if max(wins.values()) == len(names)-1 else None,
                majority=plural if max(rounds[0].values()) > half else None,
                rankings=["".join(r) for r in ranks])


def study(size, stream):
    seed = 42 + 10000 * (size-3)
    pairs = {f"{i}{j}": dict(n=0, hits=0, plain=0, plain_hits=0, examples=[], simple=[]) for i, j in combinations(range(5), 2)}
    ties = Counter()
    every = 0
    welfare = [0] * 5
    optimum, random_sum = 0, 0
    events = {k: [[0, 0] for _ in METHODS] for k in ("condorcet", "majority")}
    sample = {}
    ranking_counts = Counter()
    for idx in range(1, TRIALS + 1):
        generation, trial, rows, expected, decision_ties = json.loads(next(stream))
        assert generation == seed and trial == idx and len(rows) == VOTERS and len(rows[0]) == size
        r = count(rows)
        if size == 3:
            ranking_counts.update(r["rankings"])
            if trial in (3189, 3885):
                saved = DEST.with_name(f"trial-3-{trial:05d}.json")
                assert json.loads(saved.read_text()) == {"kind": "scores", "candidates": size, "rows": rows}
        winners, stars = r["winners"], r["stars"]
        assert winners == expected, (trial, winners, expected)
        assert decision_ties == [r["selection"]!="clear", winners[1] is None,
                                 len(r["robin"])>1, winners[3] is None, winners[4] is None]
        ties[r["selection"]] += 1
        ties["rr_step"] += len(r["robin"]) > 1
        if winners[0] and r["leader"]:
            ties["eligible_reversal"] += 1
            if winners[0] != r["leader"]:
                ties["reversal"] += 1
        for i, w in enumerate(winners):
            ties[METHODS[i]] += w is None
            for name, figures in events.items():
                if w and r[name]:
                    figures[i][1] += 1
                    figures[i][0] += w != r[name]
        if all(winners):
            every += 1
            optimum += max(stars.values())
            random_sum += sum(stars.values())
            for i, w in enumerate(winners):
                welfare[i] += stars[w]
        # Prefer simpler profiles, then trial order. All comparisons use the complete run.
        case = f"{size}-{idx:05d}"
        key = (len(set(r["rankings"])), len(set(map(tuple, rows))), case)
        for ij, pair in pairs.items():
            a, b = [winners[int(pos)] for pos in ij]
            if not (a and b):
                continue
            pair["n"] += 1
            if not any(decision_ties[int(k)] for k in ij):
                pair["plain"] += 1
                pair["plain_hits"] += a != b
            if a != b:
                pair["hits"] += 1
                for column in ("examples", "simple"):
                    if column == "simple" and any(decision_ties[int(k)] for k in ij):
                        continue
                    examples = pair[column]
                    if len(examples) < 3 or key < examples[-1]:
                        examples.append(key)
                        examples.sort()
                        del examples[3:]
                        sample[case] = dict(rows=rows, **r)
    if ranking_counts:
        assert sum(ranking_counts.values()) == TRIALS * VOTERS
        print("Three-candidate ballot distribution", dict(sorted(ranking_counts.items())))
    selected = {}
    for pair in pairs.values():
        for column in ("examples", "simple"):
            pair[column] = [k[-1] for k in pair[column]]
            for case in pair[column]:
                selected[case] = sample[case]
    assert sum(ties[s] for s in ("clear", "matchups", "fives", "unresolved")) == TRIALS
    assert ties["STAR"] == ties["unresolved"]
    assert events["condorcet"][2][0] == 0
    assert all(events["majority"][i][0] == 0 for i in (1, 2, 4))
    return dict(size=size, seed=seed, pairs=pairs, examples=selected, counts=ties,
                criteria=events, welfare=dict(n=every, best=optimum, sum=random_sum, winners=welfare))


if __name__ == "__main__":
    with subprocess.Popen(["cargo", "run", "--release", "--locked", "--quiet", "--example", "pilot"],
                          stdout=subprocess.PIPE, text=True) as program:
        data = dict(methods=METHODS, trials=TRIALS, voters=VOTERS,
                    studies=[study(k, program.stdout) for k in (3, 4, 5)])
        assert program.stdout.read() == "" and program.wait() == 0
    DEST.write_text(json.dumps(data, sort_keys=True, separators=(",", ":")) + "\n")
    for run in data["studies"]:
        print(run["size"], "candidates", run["pairs"]["12"], run["pairs"]["01"])
        print(dict(run["counts"]), run["criteria"], run["welfare"])
