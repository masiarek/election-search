# Rebuild and verify

This repository contains a Rust library, an experimental command-line client, requirements and an HTML reader. Use only synthetic data.

## Check the prototype

```sh
cargo fmt --all --check
cargo build --release --locked
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked --all-targets
python3 -B tools/check_nine.py
python3 -B tools/check_monotonicity.py
python3 -B tools/pilot.py
cargo run --release --locked --example strategy > reference/strategy.json
python3 -B tools/check_strategy.py
python3 -B tools/spatial.py --check
cargo run --release --locked --example splitting > reference/splitting.json
python3 -B tools/check_splitting.py
```

The [pilot](PILOT.md) checks Rust outcomes with a second implementation and updates the pilot data. [The spatial check](tools/spatial.py) reruns three cells of the [Voters on a line](SPATIAL.md) study and confirms that its tables show the [saved data](reference/spatial.json). Run `python3 -B tools/spatial.py` without `--check` to remeasure every cell. It takes several minutes.

## Rebuild the browser simulator

The [simulator page](SIMULATE.md) runs the library compiled to WebAssembly. Rebuild it whenever the counting code changes, then compare it with the command-line client. The check needs Node.js 18 or newer.

```sh
rustup target add wasm32-unknown-unknown
tools/build_wasm.sh
cargo build --release --locked
node tools/check_wasm.mjs docs/simulator.wasm target/release/election-search
```

[The build script](tools/build_wasm.sh) writes `docs/simulator.wasm` and replaces local folder names in it with neutral paths. [The check](tools/check_wasm.mjs) runs 14 plans through the [browser engine](web/engine.mjs) and the client, and requires identical rates, exclusion reasons, example ballots, counts before and after a change, and exact totals. The workflow runs it on a fresh build and on the committed file. A newer Rust compiler may produce different bytes with the same results, so the file is compared by behavior rather than byte for byte. The [VSE recount](VSE.md#repeat-the-check) is a separate test requiring the pinned upstream source and its locked environment.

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

Edit the top-level Markdown files, web assets or the [case register](reference/cases.json). A `<!-- simulator -->` marker in a page inserts the simulator. The builder writes CASES.md from that register and generates the HTML, search index and sitemap. Commit changes to those generated files with the sources. The workflow rebuilds and checks for drift, broken local links, missing case IDs and missing requirement coverage.

## Repeat the Rust checks

Use a current Rust toolchain compatible with the existing counter’s 2024 edition. The following commands create two new sibling directories. If those names already exist, use separate clean checkouts. Run the commands from the root of this repository.

```sh
git clone https://github.com/masiarek/star-voting-library.git ../reference-library
git -C ../reference-library checkout --detach f6e6993bc7d3c22493e06c96930e737b0253a97a
git clone https://github.com/masiarek/star-tabulation.git ../reference-counter
git -C ../reference-counter checkout --detach 40ef9c387138b923dd7a38f0b6a46416f75f9077
python3 -B tools/check_reference.py ../reference-library ../reference-counter
```

[The check script](tools/check_reference.py) verifies the two revisions, confirms the source paths and compares each selected source file with the source digest recorded by the existing counter. It runs each of the 12 [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) cases twice, by exact test name, and fails if a test is missing. Cargo may fetch its locked dependencies. The [integration tests](tests/research.rs) cover adapted examples for the other four methods.

To read the original counter’s report for the three-voter reversal, run this command from the reference-counter directory.

```sh
cargo run --locked -- tests/data/cases/01a_c3_b3_more-stars-fewer-voters.json
```

## Refresh the STAR tabulations

The [report exporter](tools/export_counts.py) reads the STAR Voting Library revision above and runs its Larry Hastings engine on the synthetic examples. Use an environment with the Library’s Python dependencies. From Election Search run the following, then rebuild the reader.

```sh
../reference-library/.venv/bin/python -B tools/export_counts.py ../reference-library
```

The exporter checks totals and winners, then saves the head-to-head table and STAR count in [the report file](https://github.com/masiarek/election-search/blob/main/reference/counts.json). Other methods in the upstream report can use different ballot conversions. Each pilot example links to its own text file. The reader can display Brook’s four scenarios without a network request.

## Changing a baseline

Propose a revision change separately. Compare the ballot, method, tie rules and expected trace with the prior version. Document the reason for every changed result. Preserve the previous inputs in version history. Record the exact commands and observations in [Tests](TESTS.md#evidence). Updating the test answer to match a new result requires an independent explanation.
