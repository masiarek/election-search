"""Build one complete, readable tabulation for every linked BetterVoting example."""
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from textwrap import fill

from export_counts import full_count

ROOT = Path(__file__).resolve().parents[1]
PROFILES = json.loads((ROOT / "reference/bv/profiles.json").read_text())
REPORTS = ROOT / "docs/cases_tabulated"
REVISION = json.loads((ROOT / "reference/cases.json").read_text())["library_revision"]
METHODS = {"IRV": "RCV-IRV", "RankedRobin": "Ranked Robin", "STAR": "STAR",
           "Approval": "Approval", "Plurality": "Plurality"}
WINNER = {
    "IRV": r"^Winner\(s\) — RCV / .*\n +(.+)$",
    "RankedRobin": r"^Winner — Ranked Robin .*?: (.+)$",
    "STAR": r"^\[STAR Voting: Winner .*\]\n +(.+)$",
    "Approval": r"^Winner — Approval .*\n +(.+)$",
    "Plurality": r"^Winner — Choose-One .*\n +(.+?) +\(",
}
RULE = "=" * 70


def filename(bv):
    return f'{bv.lower()}_{PROFILES[bv]["election"]}_tabulated.txt'


def label(race):
    name = METHODS[race["method"]]
    return f'{name} · {race["label"]}' if "label" in race else name


def source(bv, n, race):
    """The embedded YAML is sufficient to repeat this individual Library count."""
    method = "RCV_IRV" if race["method"] == "IRV" else race["method"]
    winner = race.get("library_winner", race["winner"])
    order = race.get("library_order", race.get("order"))
    lines = [f'election_title: "{bv} · Race {n} · {label(race)}"',
             f'bv_test_id: {bv}', f'bv_election_id: {PROFILES[bv]["election"]}',
             f'voting_method: {method}', 'num_winners: 1']
    if order:
        lines.append("lot_numbers: " + json.dumps(order))
    lines += ["ballots: |-", *["  " + row for row in race["ballots"]],
              "expected_winners: " + json.dumps([winner])]
    return "\n".join(lines) + "\n"


def introduction(bv):
    profile = PROFILES[bv]
    races = profile["races"]
    lines = [RULE, f'{bv} · {profile["title"]}', RULE,
             f'https://bettervoting.com/{profile["election"]}/results',
             f'{profile["voters"]} synthetic ballots per race · One winner per race', '',
             f'{"Race":<6}{"Method":<18}{"BetterVoting":<20}Library recount']
    for i, r in enumerate(races, 1):
        lines.append(f'{i:<6}{METHODS[r["method"]]:<18}{r["winner"]:<20}{r.get("library_winner", r["winner"])}')
    lines += ['', 'The first column of winners comes from the recorded BetterVoting results.',
              'The STAR Voting Library recounted each race using the ballots below.']
    if any(r["method"] == "STAR" for r in races):
        lines += ['Larry Hastings’s STAR engine counts the scores and the automatic runoff.',
                  'Any comparisons derived from stars use the Library’s conversion rules.',
                  'For other races, read the separate count using that race’s own ballots.']
    for n, race in enumerate(races, 1):
        if "note" in race:
            lines += ['', fill(f'Race {n} · {race["note"]}', width=76)]
    lines += ['', f'Library revision {REVISION}']
    return "\n".join(lines)


def heading(n, race):
    lines = [RULE, f'RACE {n} · {label(race)}', RULE,
             f'BetterVoting winner    {race["winner"]}',
             f'Library winner         {race.get("library_winner", race["winner"])}']
    if tie := race.get("tiebreak"):
        desc = {"random": "draw", "head_to_head": "head-to-head comparison",
                "five_star": "five-star count"}[tie]
        lines.append(f'BetterVoting tiebreak  {desc}')
    if "order" in race:
        lines.append(fill('BetterVoting priority  ' + ' > '.join(race["order"]),
                          width=78, subsequent_indent=' ' * 23))
    if "library_order" in race:
        lines.append('Library priority       ' + ' > '.join(race["library_order"]))
    if "eliminated" in race:
        lines.append('BetterVoting eliminated  ' + (' → '.join(race["eliminated"]) or 'Nobody'))
    return "\n".join(lines)


def check_report(bv, report):
    """Validate the embedded input, election identity and actual printed winners."""
    profile = PROFILES[bv]
    top, *blocks = report.split("\n\n" + RULE + "\nRACE ")
    assert top == introduction(bv), bv
    for n, (block, r) in enumerate(zip(blocks, profile["races"], strict=True), 1):
        key = (bv, n)
        assert (RULE + "\nRACE " + block).startswith(heading(n, r) + "\n"), key
        before, count = block.split("\nTABULATION RESULTS\n")
        assert source(bv, n, r) in before, key
        assert f'Tabulating {profile["voters"]} ballots' in count, key
        winners = re.findall(WINNER[r["method"]], count, re.M)
        assert winners == [r.get("library_winner", r["winner"])], (key, winners)
        if r["method"] == "IRV":
            dropped = re.findall(r'^   (.+?) eliminated with', count, re.M)
            assert dropped == r.get("library_eliminated", r["eliminated"]), (key, dropped)
        if r["method"] == "STAR":
            names, *rows = [line.split(",") for line in r["ballots"]]
            assert len(rows) == profile["voters"] and "[Score Distribution]" in count, key
            scoring, runoff = count.split("[STAR Voting: Automatic Runoff Round]")
            for name, scores in zip(names, zip(*rows, strict=True), strict=True):
                total = sum(map(int, scores))
                assert re.search(rf"^ +{re.escape(name)} +-- +{total}\b", scoring, re.M), key
            assert "Equal Support" in runoff, key


def render(bv, engine, folder):
    parts = [introduction(bv)]
    for n, race in enumerate(PROFILES[bv]["races"], 1):
        key = filename(bv).removesuffix("_tabulated.txt") + f'_race_{n}'
        parts += [heading(n, race), full_count(engine, folder, key, source(bv, n, race))]
    report = "\n\n".join(parts) + "\n"
    check_report(bv, report)
    return report


if __name__ == "__main__":
    library = Path(sys.argv[1]).resolve()
    assert subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=library, text=True).strip() == REVISION
    engine = library / "STARVote_LH_tabulation_engine/starvote_larry_hastings.py"
    with TemporaryDirectory() as tmp:
        folder = Path(tmp) / "cases"
        folder.mkdir()
        results = {filename(bv): render(bv, engine, folder) for bv in PROFILES}
    REPORTS.mkdir(exist_ok=True)
    for name, report in results.items():
        (REPORTS / name).write_text(report)
    print(f'Built {len(results)} election reports with {sum(len(p["races"]) for p in PROFILES.values())} races.')
