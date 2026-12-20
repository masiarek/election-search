"""Build a standalone, searchable GitHub Pages reader from the review documents."""
import csv
from hashlib import sha256
from html import escape, unescape
import json
from math import comb
from pathlib import Path
import re
from shutil import copyfile
import markdown
from bv_reports import PROFILES, filename as bv_filename

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
WEB = ROOT / "web"
SITE = "https://masiarek.github.io/election-search/"
GH = "https://github.com/masiarek/election-search"
GROUPS = {
    "Start": {"LEARN": "Start here", "SIMULATE": "Run a simulation", "FIND": "Find an example",
              "STAR_IRV": "STAR vs RCV-IRV", "CANDIDATE_COUNT": "Disagreement by field size",
              "FIELD_EXAMPLES": "3–5 candidates", "SIX_CANDIDATES": "Six candidates",
              "ABOVE_SIX": "7–10 candidates", "BEST": "Which winner?", "WALKTHROUGH": "Video walkthrough", "TIED_SCORES": "Equal stars to ranks"},
    "Explore": {"PILOT": "Compare five methods", "EXAMPLES": "Worked examples",
                "REPORTING": "STAR reporting", "RANKED": "Two ranked methods", "SCORES": "Stars and rankings",
                "MONOTONICITY": "Monotonicity", "CRITERIA": "Voting criteria",
                "PILLARS": "Five goals for voting", "SPLIT": "Vote splitting"},
    "Research": {"MODELS": "Voter models", "SPATIAL": "Voters on a line", "STRATEGY": "Does strategy work?", "VSE": "Checking VSE Sim", "RESEARCH": "Study ideas",
                 "STUDIES": "Frequency and ties"},
    "Project": {"README": "Run the Rust library", "FSD": "Functional specification",
                "DECISIONS": "Open decisions", "CASES": "Reference cases",
                "TESTS": "Tests and evidence", "CONTRIBUTING": "Rebuild and verify"},
}
PAGES = {k: "guide.html" if k == "README" else k.lower().replace("_", "-") + ".html" for group in GROUPS.values() for k in group}
FINDERS = ("FIND", "REPORTING", "STAR_IRV")
TERMS = "https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html"
COUNTS = json.loads((ROOT / "reference/counts.json").read_text())
INDEX = []
DOCS.mkdir(exist_ok=True)


def cases():
    manifest = json.loads((ROOT / "reference/cases.json").read_text())
    with (ROOT / "reference/bv-catalog.tsv").open() as catalog:
        demos = [row[0] for row in csv.reader(catalog, delimiter="\t")]
    body = ["# Twenty reference elections",
            "Synthetic inputs from the [STAR Voting Library](https://github.com/masiarek/star-voting-library). "
            "The [tests](TESTS.md#evidence) distinguish published lot orders from the prototype’s decision to stop. "
            "Compare [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [RCV-IRV](" + TERMS + ") (instant runoff voting), "
            "[Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html), "
            "[Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) and "
            "[Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html).",
            f"[Download {len(demos)} BetterVoting demonstrations · {demos[0]}–{demos[-1]}](reference/bv-catalog.tsv) "
            "as tab-separated catalog rows. Each includes a results link and a full tabulation. "
            "[Browse all election reports](https://github.com/masiarek/election-search/tree/main/docs/cases_tabulated)."]
    lib = f'https://github.com/masiarek/star-voting-library/blob/{manifest["library_revision"]}/'
    rust = f'https://github.com/masiarek/star-tabulation/blob/{manifest["counter_revision"]}/tests/data/cases/'
    for item in manifest["cases"]:
        key = item["id"]
        body += [f'<a id="{key.lower()}"></a>', f'## {key} · {item["title"]}', f'**{item["method"]}** · {item["note"]}']
        links = f'[Worked case]({lib}{item["page"]}) · [Source ballot]({lib}{item["source"]})'
        if "fixture" in item:
            links += f' · [Rust fixture]({rust}{item["fixture"]}.json)'
            body.append("The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.")
        else:
            body.append("Adapted case checked in the [integration tests](tests/research.rs).")
        if bv := item.get("bettervoting"):
            race = f' · race {bv["race"]}' if "race" in bv else ""
            body.append(f'[BetterVoting · {bv["id"]}{race}](https://bettervoting.com/{bv["election"]}/results)'
                        f' · [Full tabulation](docs/cases_tabulated/{bv_filename(bv["id"])})')
            if "note" in bv:
                body.append(bv["note"])
        else:
            src = Path(item["source"])
            report = src.parent / "cases_tabulated" / (src.stem + "_tabulated.txt")
            links += f' · [Full tabulation]({lib}{report})'
        body.append(links)
    (ROOT / "CASES.md").write_text("\n\n".join(body) + "\n")


def plain(html):
    return " ".join(unescape(re.sub("<[^>]*>", " ", html)).split())


def trial_references():
    """Use the complete trial key. Trial numbers alone recur across models and sizes."""
    return "\n".join(
        f'<p class="find-line" data-reference="{escape(p["trial"])}" hidden>'
        f'<a href="https://bettervoting.com/{p["election"]}/results">BetterVoting · {bv}</a> · '
        f'<a href="{GH}/blob/main/docs/cases_tabulated/{bv_filename(bv)}" '
        f'aria-label="Full tabulation for {bv}">Full tabulation</a></p>'
        for bv, p in PROFILES.items() if "trial" in p and not p["trial"].startswith("left-to-right-26-"))


def relink(m):
    path = m[1]
    if path.startswith("docs/cases_tabulated/"):
        bv = Path(path).name.split("_")[0].upper()
        return f'aria-label="Full tabulation for {bv}" href="{GH}/blob/main/{path}'
    if path.endswith(".md"):
        path = PAGES[path[:-3]]
    elif path.startswith(("reference/", "docs/counts/", "docs/comparisons/")):
        path = path.split("/", 1)[1]
    else:
        path = GH + "/blob/main/" + path
    return f'href="{path}'


def vse():
    rows = list(csv.DictReader((ROOT / "reference/vse.csv").open()))
    bars = []
    for old, new in zip(rows[:5], rows[10:], strict=True):
        bars.append(f'<div><b>{old["strategic_percent"]}%</b><div>')
        for item in (old, new):
            v = float(item["mean_vse_percent"])
            bars.append(f'<div class="track"><span style="width:{v:.2f}%"></span><strong>{v:.2f}%</strong></div>')
        bars.append("</div></div>")
    return ('<figure class="chart"><figcaption>Mean satisfaction efficiency by strategic share</figcaption>'
            '<p><span>Chart version</span> <span>Later version</span></p>' + "".join(bars) + '</figure>')


def trial_profile(trial):
    profile = json.loads((ROOT / f"reference/trial-{trial}.json").read_text())
    rows = []
    for i, scores in enumerate(profile["rows"], 1):
        marks = dict(zip("ABC", scores, strict=True))
        order = " &gt; ".join(sorted(marks, key=marks.get, reverse=True))
        approved = ", ".join(c for c, score in marks.items() if score >= 3)
        approved = approved or "None"
        cells = "".join(f"<td>{score}</td>" for score in scores)
        rows.append(f'<tr><th scope="row">{i}</th>{cells}<td>{order}</td><td>{approved}</td></tr>')
    return ('<details class="trial"><summary>See all 17 ballots and their rankings</summary>'
            f'<div class="trace"><div class="scroll" tabindex="0"><table aria-label="Trial {trial} scores in stars">'
            '<thead><tr><th>Voter</th><th>A</th><th>B</th><th>C</th><th>Ranking</th><th>Approves</th>'
            '</tr></thead><tbody>' + "".join(rows) + '</tbody></table></div></div></details>')


def split_rates():
    data = json.loads((ROOT / "reference/splitting.json").read_text())
    options, rows = [], []
    for run in data["simulations"]:
        percent = run["percent"]
        selected = " selected" if percent == 50 else ""
        options.append(f'<option{selected} value="{percent}">{percent}%</option>')
        p = percent / 100
        risk = sum(comb(60, k) * p**k * (1-p)**(60-k) for k in range(21, 40))
        amount = run["outcomes"][4]["spoiler"]
        exact = "&lt;0.01%" if risk < 0.0001 else f"{risk:.2%}"
        rows.append(f'<tr><td>{percent}%</td><td>{amount:,}</td><td>{amount/data["trials"]:.2%}</td>'
                    f'<td>{exact}</td></tr>')
    return ('''<section class="lab split" hidden aria-label="Compare the simulated results">
        <label for="chance">Chance each A supporter switches to B</label>
        <select id="chance">''' + "".join(options) + '''</select>
        <p id="split-rate" aria-live="polite"></p>
        <div class="scroll" tabindex="0"><table aria-label="Outcomes per method out of 10,000 trials">
        <thead><tr><th>Method</th><th>A wins</th><th>B wins</th><th>C wins</th><th>Ties</th></tr></thead>
        <tbody id="results-body"></tbody></table></div>
        <p class="key">C wins counts spoilers. B wins counts victories by the newcomer. Ties include unresolved eliminations.</p></section>
        <div class="scroll" tabindex="0"><table aria-label="Plurality simulation and exact chance of C winning">
        <thead><tr><th>Chance of switching</th><th>C wins in 10,000</th><th>Simulated share</th>
        <th>Exact probability, rounded</th></tr></thead><tbody>''' + "".join(rows) + '</tbody></table></div>')


def squeeze_count():
    """Keep each voter in the same spot as the set of candidates changes."""
    rankings = sorted(json.loads((ROOT / "reference/spatial-1102.json").read_text())["rankings"])
    tabs, panels = [], []
    for group, label, note in [
        ("ABC", "First choices", "B has the fewest first choices and goes out."),
        ("AC", "RCV-IRV final", "Both B voters move to A. The three C voters stay with C."),
        ("BA", "B vs. A", "All three C voters prefer B to A. They join the two B voters."),
        ("BC", "B vs. C", "All four A voters prefer B to C. They join the two B voters."),
    ]:
        votes = [next("ABC"[i] for i in order if "ABC"[i] in group) for order in rankings]
        totals = " · ".join(f"{c} {votes.count(c)}" for c in group)
        chips = "".join(f'<b class="vote-{c}">{c}</b>' for c in votes)
        tabs.append(f'<button type="button" role="tab" id="pick-{group}" aria-controls="votes-{group}">{label}</button>')
        panels.append(f'<div role="tabpanel" tabindex="0" id="votes-{group}" aria-labelledby="pick-{group}">'
                      f'<div class="vote-strip" aria-hidden="true">{chips}</div>'
                      f'<p><strong>{totals}</strong> {note}</p></div>')
    return ('<section class="squeeze" aria-label="Follow the nine ballots">'
            '<p><strong>Follow the nine ballots.</strong> Each box shows one voter’s choice among the candidates in the count.</p>'
            '<div class="switches" role="tablist" aria-label="Choose a count" hidden>' + "".join(tabs) + '</div>'
            '<div class="vote-labels" aria-hidden="true"><span>A first</span><span>B first</span><span>C first</span></div>'
            + "".join(panels) + '</section>')


def squeeze_report():
    """Show the same complete file here, in the download and on GitHub."""
    name = bv_filename("BV2317")
    report = (DOCS / "cases_tabulated" / name).read_text()
    races = re.findall(r"^RACE (\d+) · (.+)$", report, re.M)
    links = " · ".join(f'<a href="#race-{n}">{escape(method)}</a>' for n, method in races)
    text = re.sub(r"^RACE (\d+) · .+$", r'<span id="race-\1">\g<0></span>', escape(report), flags=re.M)
    return (f'<details class="trial" id="squeeze-report">'
            '<summary>Read all four counts here, including Larry Hastings’s STAR report</summary>'
            f'<p class="find-line">{links} · <a href="cases_tabulated/{name}" download>Download .txt</a></p>'
            f'<pre>{text}</pre><a href="#squeeze-report">Back to the report links</a></details>')


def score_guide():
    panels = []
    for n in range(1, 5):
        key = f"brook-{n}"
        bv, election = ("BV2192", "6bry7c") if n == 3 else ("BV2311", "tmxyhh")
        label = "original" if n == 3 else f"race {[1, 2, 4].index(n) + 1}"
        panels.append(
            f'<div data-stars="{n}" hidden>'
            f'<a href="https://bettervoting.com/{election}/results">BetterVoting · {bv} · {label}</a> · '
            f'<a href="{GH}/blob/main/docs/cases_tabulated/{bv_filename(bv)}" '
            f'aria-label="Full tabulation for {bv}">Full tabulation</a>'
            f'<pre tabindex="0" aria-label="STAR count for option {n}">{escape(COUNTS[key])}</pre></div>')
    return ('''<div class="guide" hidden>
            <label for="star-choice">Stars for Brook when second</label>
            <select id="star-choice"><option value="1">1 star</option><option value="2">2 stars</option>
            <option value="3" selected>3 stars (original)</option><option value="4">4 stars</option></select>
            <p aria-live="polite" id="score-result"></p>
            <details class="trial"><summary>Show Larry Hastings’s STAR tabulation</summary>'''
            + "".join(panels) + '</details></div>')


def navigation(current):
    links = ""
    for section, items in GROUPS.items():
        links += f'<h2>{section}</h2>'
        for name, title in items.items():
            active = ' aria-current="page"' if name == current else ""
            links += f'<a href="{PAGES[name]}"{active}>{title}</a>'
    return f'<nav aria-label="Sections">{links}</nav>'


def page(name, title, content, group="Overview"):
    home = name == "HOME"
    filename = "index.html" if home else PAGES[name]
    path = SITE + ("" if home else filename)
    desc = plain(content)[:175].rsplit(" ", 1)[0] + "…"
    for i, block in enumerate(re.split(r'(?=<h2\b)', content)):
        anchor = re.match(r'<h2 id="([^"]+)">(.+?)</h2>', block)
        heading = plain(anchor[2]) if anchor else title
        href = filename + ("#" + anchor[1] if anchor else "")
        txt = plain(block[anchor.end():] if anchor else block)
        if txt:
            INDEX.append(dict(page=title, title=heading, link=href, text=txt))
    content = re.sub(r'<table>.*?</table>', lambda m: '<div class="scroll" tabindex="0">'+m[0]+'</div>', content, flags=re.S)
    if not home:
        content = content.replace("<!-- pilot -->", (WEB / "pilot.html").read_text())
        content = content.replace("<!-- simulator -->", (WEB / "simulator.html").read_text())
        if name in FINDERS:
            options = "pair-options.html" if name == "STAR_IRV" else "finder-options.html"
            finder = (WEB / "finder.html").read_text().replace("    <!-- finder-options -->", (WEB / options).read_text().rstrip())
            finder = finder.replace("    <!-- saved-trials -->", trial_references() if name == "STAR_IRV" else "")
            content = content.replace("<!-- finder -->", finder)
        if name == "PILLARS":
            content = content.replace("<!-- balance -->", (WEB / "balance.html").read_text())
        if name == "SPLIT":
            content = content.replace("<!-- split -->", (WEB / "split.html").read_text())
            content = content.replace("<!-- split-rates -->", split_rates())
        if name == "SPATIAL":
            content = content.replace("<!-- squeeze-report -->", squeeze_report())
            content = content.replace("<!-- squeeze-count -->", squeeze_count())
        if name == "PILOT":
            content = content.replace("<!-- trial-profile -->", trial_profile("3-03189"))
            content = content.replace("<!-- cycle-profile -->", trial_profile("3-03885"))
        content = content.replace("<!-- vse-chart -->", vse())
        if "<!-- star-ballot -->" in content:
            content = content.replace("<!-- star-ballot -->", (WEB / "ballot.html").read_text())
        if name == "SCORES":
            content = content.replace("<!-- score-guide -->", score_guide())
        content = f"""<div class="frame layout"><aside>{navigation(name)}</aside><article>
        <div class="meta"><span class="kicker">{group} &nbsp; / &nbsp; Election Search</span>
        <button type="button" data-print hidden>Print page</button></div>{content}
        <p class="end"><a href="{GH}/blob/main/{name}.md">Read source on GitHub ↗</a></p></article></div>"""
    extra = {"PILOT": '<script defer src="pilot.js"></script>',
             "SPLIT": '<script defer src="split.js"></script>',
             "SIMULATE": '<script type="module" src="simulator.js"></script>'}.get(name, "")
    if name in FINDERS:
        extra = '<link rel="stylesheet" href="replay.css"><script type="module" src="finder.js"></script>'
    if name in ("BEST", "CANDIDATE_COUNT", "ABOVE_SIX"):
        # A newly published page can otherwise reuse the previous chart in a browser cache.
        assets = [WEB / "benchmarks.js", WEB / "benchmarks.css", ROOT / "reference/benchmarks.json"]
        version = sha256(b"".join(asset.read_bytes() for asset in assets)).hexdigest()[:12]
        extra = (f'<link rel="stylesheet" href="benchmarks.css?v={version}">'
                 f'<script type="module" src="benchmarks.js?v={version}"></script>')
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)} · Election Search</title>
<meta name="description" content="{escape(desc)}">
<meta name="theme-color" content="#073e39">
<meta property="og:title" content="{escape(title)} · Election Search">
<meta property="og:description" content="{escape(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{path}">
<link rel="canonical" href="{path}">
<link rel="icon" href="symbol.svg" type="image/svg+xml">
<link rel="stylesheet" href="styles.css">
{extra}<script defer src="app.js"></script>
</head>
<body class="{'home' if home else 'reading'}">
<a class="skip" href="#main">Skip to content</a>
<header><div class="frame bar">
<a class="brand" href="index.html"><img width="35" height="35" alt="" src="symbol.svg">Election Search</a>
<nav class="major" aria-label="Main"><a href="learn.html">Start here</a><a href="simulate.html">Simulate</a>
<a href="pilot.html">Compare</a><a href="fsd.html">Requirements</a><a href="{GH}">GitHub ↗</a></nav>
<button class="search" hidden id="search" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><path d="M15 15l6 6"/></svg>Search <kbd>/</kbd></button>
<details class="small"><summary>Menu</summary><div>{navigation(name)}<a href="{GH}">GitHub ↗</a></div></details>
</div></header>
<main id="main">{content}</main>
<footer><div class="frame"><span>Election Search · Synthetic research examples</span><a href="learn.html">Start here</a><a href="guide.html">Rust guide</a><a href="decisions.html">Decisions</a><a href="{GH}">GitHub ↗</a></div></footer>
<dialog aria-label="Search this library"><form method="dialog">
<label for="query">Search Election Search</label><button aria-label="Close search">Close</button></form>
<input type="search" id="query" placeholder="Try runoff, majority, C03 or FR-16" autocomplete="off">
<div id="matches" aria-live="polite"></div></dialog>
</body></html>
"""
    (DOCS / filename).write_text(html)


cases()
page("HOME", "Five voting methods, one electorate", (WEB / "home.html").read_text())
for group, entries in GROUPS.items():
    for name, label in entries.items():
        html = markdown.markdown((ROOT / (name + ".md")).read_text(), extensions=["tables","toc","fenced_code","sane_lists"])
        html = re.sub(r'href="([A-Z_]+\.md|(?:src|examples|reference|tests|tools|web|wasm|docs/counts|docs/comparisons|docs/cases_tabulated)/[a-z0-9_./-]+)', relink, html)
        page(name, label, html.replace('src="docs/comparisons/', 'loading="lazy" src="comparisons/'), group)
for asset in ["styles.css", "symbol.svg", "app.js", "star-ballot.png", "star-ballot.webp", "engine.mjs", "simulator.js",
              "worker.js", "finder.js", "reports.mjs", "schulze.mjs", "pairwise.mjs", "irv.mjs", "hastings.js",
              "benchmarks.js", "benchmarks.css",
              "graphics.mjs", "replay.mjs", "replay.css", "watch.html", "watch.mjs"]:
    copyfile(WEB / asset, DOCS / asset)
for item in (ROOT / "reference").iterdir():
    if item.suffix in (".csv", ".json", ".tsv") and item.name != "counts.json":
        copyfile(item, DOCS / item.name)
(DOCS / "counts").mkdir(exist_ok=True)
for key, report in COUNTS.items():
    (DOCS / "counts" / f"{key}.txt").write_text(report)
(DOCS / "search-index.js").write_text("window.SECTIONS=" + json.dumps(INDEX,ensure_ascii=False) + ";\n")
for script, data in [("pilot", "pilot"), ("split", "splitting")]:
    dataset = (DOCS / (data + ".json")).read_text().strip()
    (DOCS / (script + ".js")).write_text(f"window.{data.upper()}={dataset};\n" + (WEB / (script + ".js")).read_text())
(DOCS / ".nojekyll").touch()
(DOCS / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: " + SITE + "sitemap.xml\n")
(DOCS / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    "".join(f"<url><loc>{SITE}{path}</loc></url>\n" for path in ["", *PAGES.values()]) + "</urlset>\n")
print(f"Built {len(PAGES)+1} pages, the embedded player and {len(INDEX)} searchable sections.")
