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
python3 -B tools/models.py --check
cargo run --release --locked --example splitting > reference/splitting.json
python3 -B tools/check_splitting.py
cargo run --release --locked --example benchmarks > reference/benchmarks.json
cargo run --release --locked --example tie_rules > reference/tie_rules.json
python3 -B tools/check_tie_rules.py
```

The [pilot](PILOT.md) checks Rust outcomes with a second implementation and updates the pilot data. [The spatial check](tools/spatial.py) reruns three cells of the [Voters on a line](SPATIAL.md) study and confirms that its tables show the [saved data](reference/spatial.json). It also reproduces the [nine-voter example](SPATIAL.md#a-small-example-of-center-squeeze), checks all four BV2317 races against trial 1,102 and repeats the 10,000-election simulation. Build the diagnostic example with `cargo build --release --locked --example spatial`, then run `python3 -B tools/spatial.py` without `--check` to remeasure every cell. It takes several minutes.

[The voter-model check](tools/models.py) reruns three cells of [Voter models](MODELS.md) and confirms that its tables show the [saved data](reference/models.json). Run `python3 -B tools/models.py` without `--check` to remeasure every cell. It takes several minutes.

The [benchmark example](examples/benchmarks.rs) counts 10,000 trials for each of 196 settings. [Disagreement by candidate count](CANDIDATE_COUNT.md), [seven to ten candidates](ABOVE_SIX.md) and [the winner tests](BEST.md) all use these counts. Rebuild the site after regenerating them. The site checks compare the printed examples with the saved results.

The [settled-ties example](examples/tie_rules.rs) reuses the same trials and settles every tie. [Its check](tools/check_tie_rules.py) confirms that tie-free elections keep their published winners and that both tables on [Disagreement by candidate count](CANDIDATE_COUNT.md#what-if-every-tie-is-settled) show the saved counts.

## Rebuild the browser simulator

The [simulator page](SIMULATE.md) runs the library compiled to WebAssembly. Rebuild it whenever the counting code changes, then compare it with the command-line client. The check needs Node.js 18 or newer.

```sh
rustup target add wasm32-unknown-unknown
tools/build_wasm.sh
cargo build --release --locked
node tools/check_wasm.mjs docs/simulator.wasm target/release/election-search
node tools/pair_reports.mjs
```

[The build script](tools/build_wasm.sh) writes `docs/simulator.wasm` and replaces local folder names in it with neutral paths. [The check](tools/check_wasm.mjs) runs 19 plans through the [browser engine](web/engine.mjs) and the client, and requires identical rates, exclusion reasons, example ballots, counts before and after a change, and exact totals. It also feeds every plan to four engines that reply in a scrambled order, as the page's [Web Workers](web/worker.js) do, and requires each running total to match the single-thread path. The workflow runs it on a fresh build and on the committed file. A newer Rust compiler may produce different bytes with the same results, so the file is compared by behavior rather than byte for byte. The [VSE recount](VSE.md#repeat-the-check) is a separate test requiring the pinned upstream source and its locked environment.

To verify the [exact five-voter table](STAR_IRV.md#how-many-cases-exist), run `cargo run --release --locked --example five_voters`. To regenerate the saved comparisons and their SVG diagrams, run `node tools/pair_reports.mjs ../reference-library/.venv/bin/python ../reference-library/STARVote_LH_tabulation_engine`. The exporter checks the Python files against the pinned browser engine. Run it without arguments to verify the saved reports and drawings against Rust offline. The [replay](STAR_IRV.md#replay) and the printable illustrations share [the same drawing code](web/graphics.mjs).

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

## Link an election

Give readers two links together. **BetterVoting · BV number** opens the election results. **Full tabulation** opens the matching `_tabulated.txt` file on GitHub. See the [before and after elections](MONOTONICITY.md#see-a-second-example-on-bettervoting) or [browse the reports](https://github.com/masiarek/election-search/tree/main/docs/cases_tabulated).

Keep all races in one report, in BetterVoting order. When both counts elect the same candidate, show **Winner** once in the summary and once in the race details. Use separate **BetterVoting** and **Library recount** columns only for races where they disagree. Align the winner, tiebreak, priority and elimination values in the race details.

Include the synthetic ballots, the full count and any tiebreaks for each race. For STAR, include Larry Hastings’s scoring and runoff report. Explain differences in winners or elimination order, even when different elimination orders lead to the same winner.

Verify the BetterVoting ID, candidate order, ballots and recorded results. Add only synthetic inputs to [the report profiles](https://github.com/masiarek/election-search/blob/main/reference/bv/profiles.json). Each ranked row gives the number of ballots followed by the preference order. Each score or mark row follows the candidate names in the first row.

In Markdown, place the results link first and a relative link to the report in `docs/cases_tabulated/` second. The site opens the report in GitHub’s file view. For a standalone example without a BetterVoting election, link the full count on its own.

Use the [reporting guide](REPORTING.md) for new synthetic examples. [Generated elections](FIND.md) have a replay link, downloadable YAML and a full text count. Keep the generated inputs in the browser. For the optional independent recount, keep the pinned [worker sources and digests](web/hastings.js) in sync with the Library version used by the exporter. Check the Python output against the same local input, including a finalist tie and a reversal. The instant Rust count remains available while Python loads.

## Refresh the STAR tabulations

The [BetterVoting report exporter](tools/bv_reports.py) runs the Library engine on each race and combines the reports for each election. The [STAR exporter](tools/export_counts.py) creates the standalone reports for simulations and worked examples. Use the pinned Library checkout above with its Python dependencies installed.

```sh
../reference-library/.venv/bin/python -B tools/export_counts.py ../reference-library
../reference-library/.venv/bin/python -B tools/bv_reports.py ../reference-library
.venv/bin/python -B tools/build.py
.venv/bin/python -B tools/check_docs.py
```

The standalone exporter checks totals and winners and saves the inputs and full engine output in [the report file](https://github.com/masiarek/election-search/blob/main/reference/counts.json). The reader can display Brook’s four scenarios without a network request. Some Library comparisons derive other ballots from stars. Use the separately listed races to check what BetterVoting counted.

## Draw the STAR card for a Library case

The [card tool](tools/star_card.mjs) reads a single-winner STAR case from the [STAR Voting Library](https://masiarek.github.io/star-voting-library/). It accepts a literal `ballots` block with comma-separated scores and supports a `Count:` header for grouped ballots. The Rust client must resolve the winner. The picture shows total stars, both runoff counts, equal support and each finalist’s share of the voters who expressed a preference. Up to 17 ballots appear as individual tiles. Larger elections use a proportional bar.

```sh
cargo build --release --locked
node tools/star_card.mjs ../star-voting-library/method_comparisons/center_squeeze/cases/center_squeeze_star.yaml target/center.svg
```

## Changing a baseline

Propose a revision change separately. Compare the ballot, method, tie rules and expected trace with the prior version. Document the reason for every changed result. Preserve the previous inputs in version history. Record the exact commands and observations in [Tests](TESTS.md#evidence). Updating the test answer to match a new result requires an independent explanation.
