"""Validate site links, study totals, search records, reference evidence and trace IDs."""
from pathlib import Path
from html.parser import HTMLParser
import json
import re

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
assert len(pages) == 22 and len(search) >= 100
assert {"balance-try", "balance-result", "reverse"} <= pages["pillars.html"].ids
assert {"switchers", "chance", "split-verdict", "results-body"} <= pages["split.html"].ids
assert "split.js" in pages["split.html"].refs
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

spec, tests = [(ROOT / name).read_text() for name in ("FSD.md", "TESTS.md")]
reqs = re.findall(r"\*\*FR-(\d+)", spec)
assert reqs == [f"{i:02}" for i in range(1, 20)]
for key in reqs:
    assert re.search(rf"\| FT-{key} \| US-\d+ · FR-{key} \|", tests)
assert re.findall(r"\| E(\d+) ·", spec) == list(map(str, range(1, 11)))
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
    for name, votes in zip(names, zip(*rows), strict=True):
        assert re.search(rf"^ +{name} +-- +{sum(votes)}\b", report, re.M), (key, name)

for name in ("scores.html", "examples.html"):
    assert {"star-ballot.png", "https://www.equalvote.org/star"} <= set(pages[name].refs)
for n in range(1, 5):
    assert f"counts/brook-{n}.txt" in pages["scores.html"].refs
print(f"Site links, anchors, search, 19 requirements, 10 events, 20 cases, {len(inputs)} STAR counts and 60 report views passed.")
