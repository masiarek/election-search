# Rebuild and verify

This repository contains a requirements draft, an HTML reader and a check of an existing Rust dependency. The small Python programs build the documentation and run selected upstream tests. They do not implement the proposed election search.

## Review a decision

Start with [five decisions](DECISIONS.md). When suggesting a change, name a decision or requirement ID and the smallest invented example that would clarify it. Keep personal data, live ballot records, secrets and operational logs out of the repository.

## Build the site

Use Python 3.11 or newer and the pinned Markdown package.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -B tools/build.py
.venv/bin/python -B tools/check_docs.py
.venv/bin/python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open the local server on port 8000. Press / to search. The reader uses a local index and needs no search service. GitHub Pages serves the checked-in docs directory from main.

Edit the top-level Markdown files, web assets or the [case register](reference/cases.json). The builder writes CASES.md from that register and generates the HTML, search index and sitemap. Commit changes to those generated files with the sources. The workflow rebuilds and checks for drift, broken local links, missing case IDs and missing requirement coverage.

## Repeat the Rust checks

Use a current Rust toolchain compatible with the existing counter’s 2024 edition. The following commands create two new sibling directories. If those names already exist, use separate clean checkouts. Run the commands from the root of this repository.

```sh
git clone https://github.com/masiarek/star-voting-library.git ../reference-library
git -C ../reference-library checkout --detach f6e6993bc7d3c22493e06c96930e737b0253a97a
git clone https://github.com/masiarek/star-tabulation.git ../reference-counter
git -C ../reference-counter checkout --detach 40ef9c387138b923dd7a38f0b6a46416f75f9077
python3 -B tools/check_reference.py ../reference-library ../reference-counter
```

[The check script](tools/check_reference.py) verifies the two revisions, confirms the source paths and compares each selected source file with the source digest recorded by the existing counter. It runs each of the 12 STAR cases twice, by exact test name, and fails if a test is missing. Cargo may fetch its locked dependencies. The reference cases for the other methods remain planned inputs.

To read the original counter’s report for the three-voter reversal, run this command from the reference-counter directory.

```sh
cargo run --locked -- tests/data/cases/01a_c3_b3_more-stars-fewer-voters.json
```

## Changing a baseline

Propose a revision change separately. Compare the ballot, method, tie rules and expected trace with the prior version. Document the reason for every changed result. Preserve the previous inputs in version history. Record the exact commands and observations in [Tests](TESTS.md#evidence). Updating the test answer to match a new result requires an independent explanation.
