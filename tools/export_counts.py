"""Refresh STAR reports with the Library's pinned Larry Hastings engine."""
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / "reference"


def cases():
    originals = json.loads((REF / "star.json").read_text())
    brook = originals[0]
    assert brook["id"] == "C01"
    for n in range(1, 5):
        rows = [[a, n if b == 3 else b, c] for a, b, c in brook["rows"]]
        label = "original" if n == 3 else "hypothetical"
        yield (f"brook-{n}", f"Brook in second place with {n} star{'s' if n > 1 else ''} ({label})", ["Avi", "Brook", "Cole"],
               rows, "Avi" if n == 1 else "Brook")

    majority = originals[2]
    assert majority["id"] == "C03"
    names = ["Ann", "Bob", "Carl"]
    for loser, winner in [("Carl", "Ann"), ("Ann", "Bob")]:
        keep = [i for i, c in enumerate(names) if c != loser]
        rows = [[row[i] for i in keep] for row in majority["rows"]]
        yield (f"c03-without-{loser.lower()}", f"C03 without {loser}",
               [names[i] for i in keep], rows, winner)
    yield ("majority-control", "First-choice majority and head-to-head winner", list("ABC"),
           [[5, 2, 0]] * 3 + [[0, 2, 5]] * 2, "A")
    yield ("approval-control", "Approval at 4 or more stars elects B. Who wins STAR?", list("ABC"),
           [[5, 4, 0]] * 3 + [[0, 5, 1]] * 2, "A")

    yield ("split-25", "Vote splitting with 35, 25 and 40 first choices", list("ABC"),
           [[5, 2, 0]] * 35 + [[4, 5, 0]] * 25 + [[1, 0, 5]] * 40, "A")
    yield ("balance", "Opposite scores and the five-star tiebreak", list("ABC"),
           [[4, 0, 0], [0, 4, 0], [5, 2, 0], [0, 3, 5]], "A")

    ballot = json.loads((REF / "star-ballot.json").read_text())
    yield ("star-ballot", "One voter per small ballot in the Equal Vote graphic",
           ["Andre", "Blake", "Carmen", "David", "Erin"], ballot["rows"], "Andre")

    strategy = json.loads((REF / "strategy.json").read_text())["STAR"]
    for event in ("first_benefit", "first_harm"):
        case = strategy[event]
        trial = case["trial"]
        rows = json.loads((REF / f"strategy-{trial}.json").read_text())["rows"]
        assert rows[0] == case["first_row"]
        for stage in ("before", "after"):
            marks = rows if stage == "before" else [case["edited"], *rows[1:]]
            yield (f"strategy-{trial}-{stage}", f"Strategy trial {trial} ({stage})",
                   list("ABC"), marks, "ABC"[case[stage]])

    data = json.loads((REF / "pilot.json").read_text())
    for study in data["studies"]:
        for trial, record in study["examples"].items():
            yield (trial, f"Trial {trial}", list("ABCDE"[:study["size"]]),
                   record["rows"], record["winners"][0])
    trial = "3-03189"
    rows = json.loads((REF / f"trial-{trial}.json").read_text())["rows"]
    yield trial, f"Trial {trial}", list("ABC"), rows, "A"


def full_count(engine, folder, key, yaml):
    """Keep the engine's input and report together, without temporary file links."""
    src = folder / f"{key}.yaml"
    src.write_text(yaml)
    subprocess.run([sys.executable, "-B", engine, src], check=True, stdout=subprocess.DEVNULL)
    raw = (folder / f"{folder.name}_tabulated" / f"{key}_tabulated.txt").read_text()
    # These paths point to local side files for hypothetical score conversions.
    raw = re.sub(r"  Full round-by-round reports .*\n(?:  RCV-[^\n]+\n)+", "", raw)
    return "\n".join(line.rstrip() for line in raw.splitlines()).strip()


def render(engine, folder, key, title, names, rows, winner):
    marks = "\n".join("  " + ",".join(map(str, row)) for row in [names, *rows])
    yaml = (f'election_title: "{title}"\nvoting_method: STAR\nnum_winners: 1\n'
            f'ballots: |-\n{marks}\nexpected_winners: [{winner}]\n')
    raw = full_count(engine, folder, key, yaml)
    tally = raw[raw.index("--- STAR Voting Method (single winner) ---"):].strip()
    assert tally.endswith("\n " + winner), (key, winner, tally[-125:])
    for name, col in zip(names, zip(*rows), strict=True):
        assert re.search(rf"^ +{name} +-- +{sum(col)}\b", tally, re.M), (key, name, sum(col))
    return (f"{title}\nSTAR Voting Library · Larry Hastings’s STAR engine\n"
            "The Library derives any other methods shown here from the star scores.\n"
            "Election Search can use different ballot conversions and tie rules.\n\n"
            f"{raw}\n")


if __name__ == "__main__":
    library = Path(sys.argv[1]).resolve()
    revision = json.loads((REF / "cases.json").read_text())["library_revision"]
    assert subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=library, text=True).strip() == revision
    engine = library / "STARVote_LH_tabulation_engine/starvote_larry_hastings.py"
    with TemporaryDirectory() as tmp:
        folder = Path(tmp) / "cases"
        folder.mkdir()
        reports = {item[0]: render(engine, folder, *item) for item in cases()}
    (REF / "counts.json").write_text(json.dumps(reports, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
    print(f"Verified totals and winners for {len(reports)} STAR tabulations.")
