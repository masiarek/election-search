"""Validate site links, study totals, search records, reference evidence and trace IDs."""
from pathlib import Path
from html.parser import HTMLParser
import csv
import json
import re

import bv_reports
from export_counts import cases

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
METHOD = re.compile(r"\b(?:STAR|RCV-IRV|Ranked Robin|RR|Approval|Plurality|Score voting)\b")


class Audit(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.refs = []
        self.methods = {}
        self.in_main = False
        self.skip = 0
        self.href = None
        self.feed(path.read_text())
        self.close()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "main":
            self.in_main = True
        if tag == "a":
            self.href = attributes.get("href")
        if tag in self.skip_tags:
            self.skip += 1
        if "id" in attributes:
            key = attributes["id"]
            assert key not in self.ids, f"duplicate ID {key}"
            self.ids.add(key)
        for key in ("href", "src"):
            if key in attributes:
                self.refs.append(attributes[key])

    # Only the first mention in the reading text or a table needs a guide.
    skip_tags = {"nav", "form", "button", "pre", "code", "h1", "h2", "h3", "h4", "svg", "script"}

    def handle_endtag(self, tag):
        if tag == "main":
            self.in_main = False
        if tag == "a":
            self.href = None
        if tag in self.skip_tags:
            self.skip -= 1

    def handle_data(self, data):
        if self.in_main and not self.skip:
            for method in METHOD.findall(data):
                self.methods.setdefault("Ranked Robin" if method == "RR" else method, self.href)


pages = {p.name: Audit(p) for p in DOCS.glob("*.html")}
search = json.loads((DOCS / "search-index.js").read_text().split("=", 1)[1].strip()[:-1])
pages["index.html"].refs.extend(s["link"] for s in search)
assert len(pages) == 33 and len(search) >= 100
for page in ("candidate-count.html", "above-six.html", "best.html"):
    assert any(link.startswith("benchmarks.js?v=") for link in pages[page].refs), page
    assert any(link.startswith("benchmarks.css?v=") for link in pages[page].refs), page
assert 'data-study="large" id="chart"' in (DOCS / "above-six.html").read_text()
assert "above-six.html?candidates=7&voters=101&model=seeded-stars#chart" in pages["candidate-count.html"].refs
assert "watch.mjs" in pages["watch.html"].refs
assert {"find-test", "what-does-better-mean"} <= pages["star-irv.html"].ids
for saved in (DOCS / "comparisons").glob("*_tabulated.txt"):
    diagram = "comparisons/" + saved.name.replace("_tabulated.txt", ".svg")
    assert any(diagram in page.refs and "comparisons/" + saved.name in page.refs
               for page in pages.values()), f"Missing illustrated example for {saved.name}"
assert "large-pairs" in pages["reporting.html"].ids and "large-fields" in pages["reporting.html"].ids
assert "tied-scores.html" in pages["star-irv.html"].refs
assert all("irv-rounds" in pages[page].ids for page in ("reporting.html", "find.html", "star-irv.html"))
assert {"find-candidates", "find-voters", "find-model", "find-prev", "equal-stars"} <= pages["star-irv.html"].ids
for name in ("find.html", "reporting.html", "star-irv.html"):
    assert {"finder", "find-next", "find-report", "run-lh", "replay"} <= pages[name].ids
    assert "finder.js" in pages[name].refs
assert {"balance-try", "balance-result", "reverse"} <= pages["pillars.html"].ids
assert {"switchers", "chance", "split-verdict", "results-body"} <= pages["split.html"].ids
assert "split.js" in pages["split.html"].refs
assert {"a-small-example-of-center-squeeze", "squeeze-report", "votes-ABC", "votes-AC",
        "votes-BA", "votes-BC", "race-1", "race-2", "race-3", "race-4"} <= pages["spatial.html"].ids
assert {"spatial-1102.json", "cases_tabulated/" + bv_reports.filename("BV2317")} <= set(pages["spatial.html"].refs)
assert "what-the-six-colors-mean" in pages["vse.html"].ids
for name in pages:
    placeholder = re.search(r"<!-- [a-z-]+ -->", (DOCS / name).read_text())
    assert placeholder is None, f"Unexpanded placeholder in {name}: {placeholder[0]}"
for page, audit in pages.items():
    for method, href in audit.methods.items():
        assert href, f"{page}: link the first mention of {method} to a guide"
    for link in audit.refs:
        if link.startswith("https://"):
            continue
        name, _, anchor = link.partition("#")
        name = name.partition("?")[0] or page
        assert (DOCS / name).is_file(), (page, link)
        if anchor:
            assert anchor in pages[name].ids, (page, link)

def check_benchmarks():
    """Reconcile the paired study, the tie-order experiment and the printed tables."""
    data = json.loads((DOCS / "benchmarks.json").read_text())
    assert (data["seed"], data["trials"]) == (42, 10000)
    cells = {(c["candidates"], c["voters"]): c for c in data["cells"]}
    assert len(cells) == len(data["cells"]) == 56
    for n in range(3, 11):
        for v in (3, 5, 7, 9, 11, 17, 101):
            cell = cells[n, v]
            models, order = cell["models"], cell["sensitivity"]
            expected = {"seeded-stars", "left-to-right", "spatial"}
            if n <= 6:
                expected.add("strict-stars")
            assert set(models) == expected
            left, seeded = models["left-to-right"], models["seeded-stars"]
            assert left["star_decided"] == seeded["star_decided"]
            assert order["changed"] <= order["both"]
            assert order["both"] + order["left_only"] == left["irv_decided"]
            assert order["both"] + order["seeded_only"] == seeded["irv_decided"]
            for counts in models.values():
                assert counts["pair_star"] + counts["pair_irv"] <= counts["different"] <= counts["both"]
                assert counts["both"] <= min(counts["star_decided"], counts["irv_decided"])
                assert counts["star_decided"] + counts["irv_decided"] - counts["both"] <= data["trials"]
                for key, value in counts["score_schulze"].items():
                    assert value == counts["score_cw"][key] + counts["schulze_no_cw"][key]
            if n == 6:
                row = models["strict-stars"]
                rate = row["different"] / row["both"]
                line = f'| {row["both"]:,} | {row["different"]:,} | {rate:.2%} |'
                assert f'voters={v}&model=strict-stars#chart) {line}' in (ROOT / "SIX_CANDIDATES.md").read_text()
            if n > 6 and v == 101:
                line = (f'| [{n}](#{n}-candidates) | {seeded["different"]:,} / {seeded["both"]:,} | '
                        f'{left["different"]:,} / {left["both"]:,} | {order["changed"]:,} / {order["both"]:,} |')
                assert line in (ROOT / "ABOVE_SIX.md").read_text()
    print("Verified 196 paired comparisons, tie orders and the six- and seven-to-ten-candidate tables.")


check_benchmarks()
spec, tests = [(ROOT / name).read_text() for name in ("FSD.md", "TESTS.md")]
reqs = re.findall(r"\*\*FR-(\d+)", spec)
assert reqs == [f"{i:02}" for i in range(1, 20)]
for key in reqs:
    assert re.search(rf"\| FT-{key} \| US-\d+ · FR-{key} \|", tests)
assert re.findall(r"\| E(\d+) ·", spec) == list(map(str, range(1, 12)))
for i in range(1, 21):
    assert f"c{i:02}" in pages["cases.html"].ids
catalog = json.loads((DOCS / "cases.json").read_text())
for item in catalog["cases"]:
    if bv := item.get("bettervoting"):
        link = f'https://bettervoting.com/{bv["election"]}/results'
        assert link in pages["cases.html"].refs
        if bv["id"] == "BV2192":
            for page in ("index.html", "examples.html", "scores.html"):
                assert link in pages[page].refs


def check_winner_layout(bv, races, report):
    """Read the printed columns independently, including reports with mixed results."""
    top, *details = report.split("\n\n" + bv_reports.RULE + "\nRACE ")
    rows = []
    columns = []
    for line in top.splitlines():
        if line.startswith("Race  "):
            columns = re.split("  +", line)[2:]
        elif re.match(r"^\d+  ", line):
            rows.append((columns, re.split("  +", line)))
    for i, (race, (columns, row), block) in enumerate(zip(races, rows, details, strict=True), 1):
        recorded = race["winner"]
        library = race.get("library_winner", recorded)
        same = recorded == library
        assert columns == (["Winner"] if same else ["BetterVoting", "Library recount"]), (bv, i)
        winners = [recorded] if same else [recorded, library]
        assert row == [str(i), bv_reports.METHODS[race["method"]], *winners], (bv, i)
        lines = block.split("\n\n", 1)[0].splitlines()[2:]
        fields = [re.fullmatch(r"(.*?)  +(\S.*)", line) for line in lines]
        assert all(fields) and len({field.start(2) for field in fields}) == 1, (bv, i)
        labels = ["Winner"] if same else ["BetterVoting winner", "Library winner"]
        actual = [field.groups() for field in fields if field[1].lower().endswith("winner")]
        assert actual == list(zip(labels, winners)), (bv, i)


# Pair every BetterVoting results link with that election's verified report.
expected = {}
for bv, profile in bv_reports.PROFILES.items():
    name = bv_reports.filename(bv)
    report = (bv_reports.REPORTS / name).read_text()
    bv_reports.check_report(bv, report)
    check_winner_layout(bv, profile["races"], report)
    result = f'https://bettervoting.com/{profile["election"]}/results'
    assert result not in expected, result
    expected[result] = f'https://github.com/masiarek/election-search/blob/main/docs/cases_tabulated/{name}'

linked = set()
link_count = 0
sources = {page: audit.refs for page, audit in pages.items()}
sources["pilot.js"] = re.findall(r'href="([^"]+)"', (DOCS / "pilot.js").read_text())
for page, links in sources.items():
    for i, url in enumerate(links):
        if url.startswith("https://bettervoting.com/") and url != "https://bettervoting.com/":
            assert url in expected and links[i+1:i+2] == [expected[url]], (page, url)
            linked.add(url)
            link_count += 1
assert linked == set(expected), set(expected) - linked
with (DOCS / "bv-catalog.tsv").open() as tab:
    for row in csv.reader(tab, delimiter="\t"):
        assert expected[row[2]] == row[18] and bv_reports.filename(row[0]) in row[18], row[0]

assert "pilot.html#methodology" in (DOCS / "index.html").read_text()
assert "#methodology" in pages["pilot.html"].refs
assert (DOCS / "simulator.wasm").read_bytes()[:4] == b"\0asm"
assert "simulator" in pages["simulate.html"].ids and "simulator.js" in pages["simulate.html"].refs
assert len([r for r in pages["simulate.html"].refs if r.startswith("simulate.html?")]) >= 6
data = json.loads((DOCS / "pilot.json").read_text())
assert [d["size"] for d in data["studies"]] == [3, 4, 5]
for d in data["studies"]:
    assert len(d["pairs"]) == 10
    for pair, row in d["pairs"].items():
        a, b = map(int, pair)
        assert 0 < row["hits"] <= row["n"] <= data["trials"]
        assert row["plain_hits"] <= row["hits"] and row["plain"] <= row["n"]
        for key in ("examples", "simple"):
            assert len(set(row[key])) == 3
            for case in row[key]:
                r = d["examples"][case]
                assert len(r["rows"]) == data["voters"]
                w = r["winners"]
                assert w[a] and w[b] and w[a] != w[b]
                if key == "simple":
                    assert 0 not in (a,b) or r["selection"] == "clear"
                    assert 2 not in (a,b) or len(r["robin"]) == 1

# Verify the printable STAR counts against their inputs, including the dynamically linked trials.
reports = json.loads((ROOT / "reference/counts.json").read_text())
assert set(reports) == {p.stem for p in (DOCS / "counts").glob("*.txt")}
inputs = list(cases())
assert {case[0] for case in inputs} == set(reports)
for key, title, names, rows, winner in inputs:
    report = (DOCS / "counts" / f"{key}.txt").read_text()
    assert report == reports[key] and report.startswith(title + "\n") and report.endswith(f"\n {winner}\n"), key
    assert f"Tabulating {len(rows)} ballots." in report, key
    marks = "\n".join("  " + ",".join(map(str, row)) for row in [names, *rows])
    assert f"ballots: |-\n{marks}\nexpected_winners:" in report, key
    assert "TABULATION RESULTS" in report and "[Score Distribution]" in report, key
    for name, votes in zip(names, zip(*rows), strict=True):
        assert re.search(rf"^ +{name} +-- +{sum(votes)}\b", report, re.M), (key, name)

for name in ("scores.html", "examples.html"):
    assert {"star-ballot.png", "https://www.equalvote.org/star"} <= set(pages[name].refs)
for n in range(1, 5):
    assert f"counts/brook-{n}.txt" in pages["scores.html"].refs
print(f"Site links, anchors, search, 19 requirements, 11 events, 20 cases and {len(inputs)} STAR counts passed.")
print(f"{link_count} BetterVoting links verified across {len(expected)} complete election reports.")
