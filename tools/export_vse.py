"""Export synthetic comparison inputs from a pinned VSE Sim checkout to temporary files.
Run with the checkout's environment, as described in VSE.md. No repository data is modified.
"""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import subprocess
import sys

CHART = "38516893a05d566c1eb4a307c19fd993f9e5ff71"
CURRENT = "558e6568f0aa2abe6d76234e4916b31d8abc9669"
LABELS = ["honBallot", "Prob.strat25_hon75.", "Prob.strat50_hon50.",
          "Prob.strat75_hon25.", "stratBallot"]


def chunk(job):
    root, revision, path, number = job
    sys.path[:0] = [str(root), str(root / "src")]
    from scripts import recalculate_irv_pages as experiment

    class Capture(experiment.Irv):
        def results(self, ballots, **kwargs):
            result = super().results(ballots, **kwargs)
            # Historical results() received preference orders. New code receives rank vectors.
            self.samples.append((ballots, result[0] if revision == CHART else result.index(max(result))))
            return result

        def resultsTable(self, eid, emodel, cands, voters, *args, **kwargs):
            self.samples = []
            data = super().resultsTable(eid, emodel, cands, voters, *args, **kwargs)
            # smartOss reuses an earlier count. The other seven calls are one-to-one.
            pairs = {row["chooser"]: (b, w, row["vse"])
                     for row, (b, w) in zip([r for r in data if r["chooser"] != "smartOss"],
                                            self.samples, strict=True)}
            observation = dict(utility=[list(v) for v in voters],
                               scenarios=[pairs[k] for k in LABELS])
            out.write(json.dumps(observation, default=float, separators=(",", ":")) + "\n")
            return data

    saved = experiment.Irv
    experiment.Irv = Capture
    try:
        with (path / f"{number}.jsonl").open("x") as out:
            experiment._recalculate_chunk(1500, f"target15000:chunk:{number}")
    finally:
        experiment.Irv = saved
    return number


if __name__ == "__main__":
    root = Path(sys.argv[1]).resolve()
    dest = Path(sys.argv[2]).resolve()
    rev = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
    if rev not in (CHART, CURRENT) or subprocess.check_output(["git", "status", "--porcelain"], cwd=root):
        raise SystemExit("Expected a clean VSE Sim checkout at the chart or comparison revision.")
    dest.mkdir(parents=True, exist_ok=False)
    (dest / "revision").write_text(rev)
    with ProcessPoolExecutor(max_workers=5) as pool:
        for i in pool.map(chunk, ((root, rev, dest, i) for i in range(10))):
            print("Completed chunk", i, flush=True)
