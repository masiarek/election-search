"""Replay selected cases in two existing, pinned repositories. No new voting code."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]


def run(where, *args):
    return subprocess.check_output(args, cwd=where, text=True)


def require(ok, detail):
    if not ok:
        raise SystemExit(detail)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("library", type=Path)
    ap.add_argument("counter", type=Path)
    args = ap.parse_args()
    plan = json.loads((ROOT / "reference/cases.json").read_text())
    for path, key in [(args.library, "library_revision"), (args.counter, "counter_revision")]:
        require(run(path, "git", "rev-parse", "HEAD").strip() == plan[key], f"Check revision of {path}")
        require(not run(path, "git", "status", "--porcelain"), f"Use a clean checkout of {path}")
    index = json.loads((args.counter / "tests/data/index.json").read_text())
    cases = plan["cases"]
    require([c["id"] for c in cases] == [f"C{i:02}" for i in range(1, 21)], "Incomplete case list")
    selected = [c for c in cases if c["method"] == "STAR"]
    require(selected == cases[:12] and len({c["fixture"] for c in selected}) == 12,
            "Expected 12 distinct STAR fixtures, C01 through C12")
    for case in cases:
        for key in ("source", "page"):
            require((args.library / case[key]).is_file(), "Missing " + case[key])
    for case in selected:
        name = case["fixture"]
        path = args.counter / "tests/data/cases" / (name + ".json")
        fixture = json.loads(path.read_text())
        require(index[name]["library_path"] == case["source"], f"{name}: wrong path")
        raw = (args.library / case["source"]).read_bytes()
        require(hashlib.sha256(raw).hexdigest() == fixture["source"]["sha256"], f"{name}: source changed")
        for test in ("expected_winner", "reference_count"):
            test_id = f"{test}::{name}"
            outcome = run(args.counter, "cargo", "test", "--quiet", "--locked", "--test",
                          "library_cases", "--", "--exact", test_id)
            require("1 passed; 0 failed" in outcome and test_id in outcome, "Did not run " + test_id)
        print(case["id"], name, "winner and reference count passed")
    print("Existing Rust STAR counter only. 12 winner checks and 12 reference checks passed.")


if __name__ == "__main__":
    main()
