# Election Search

**Rust research prototype · 19 December 2026**
[Start here](LEARN.md) · [Run a simulation in your browser](https://masiarek.github.io/election-search/simulate.html) · [Open the searchable website](https://masiarek.github.io/election-search/) · [Compare five methods](https://masiarek.github.io/election-search/pilot.html) · [Review the requirements](FSD.md) · [Five decisions](DECISIONS.md)

The same voters can elect different winners under different counting rules. Election Search invents voters and counts their ballots under [STAR Voting](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) (instant runoff), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html), [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) and [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html). It finds small elections where the winner changes, prints the ballots so you can check them by hand, and measures how often each surprise happens. RCV is the broader family of ranked choice methods.

**New to election simulations?** [Start here](LEARN.md) explains the goals, the science behind the numbers (voter models, samples, 95% intervals and seeds) and the research questions worth asking. The [browser simulator](https://masiarek.github.io/election-search/simulate.html) runs this Rust library compiled to WebAssembly and shows the `cargo run` command that reproduces each run.

| | [In the browser](SIMULATE.md) | With Rust, from this repository |
| --- | --- | --- |
| Good for | Learning and quick questions | Long runs, large fields, exact counts and saved evidence |
| Limits | 3 to 10 candidates (6 at most with distinct stars), 1,001 voters, 10,000 elections | 26 candidates (6 with distinct stars), 100,000 voters, 10,000,000 elections |
| Same answers? | Yes. An automated check compares the two on every change. | |

[Compare STAR and RCV-IRV](https://masiarek.github.io/election-search/star-irv.html) · [Generate a three-method disagreement](https://masiarek.github.io/election-search/find.html) · [Review STAR reporting proposals](https://masiarek.github.io/election-search/reporting.html)

## Start with one command

Use a Rust toolchain supporting the 2024 edition. The initial build fetches the pinned [STAR counter](https://github.com/masiarek/star-tabulation).

```sh
git clone https://github.com/masiarek/election-search.git
cd election-search
cargo run --release --locked -- simulate
```

The default run compares RCV-IRV and Ranked Robin using identical rankings from 0–5 stars. It measures 10,000 elections with 17 voters, three candidates and seed 42. It prints exclusions and a 95% Wilson interval, compares all ten pairs and prints three simple examples. [Explore the results](PILOT.md). Use `--examples 0` for totals alone and `--json` to save the study. The `replay` command can verify the counts and exclusions even when there are no examples.

[Try the vote-splitting simulation](SPLIT.md) · [Test the five goals](PILLARS.md) · [Read the VSE legend](VSE.md#what-the-six-colors-mean)

## Ask another question

```sh
# Read a five-voter example. Compare the four-star Approval cutoff.
cargo run --release -- count reference/ann.json --cutoff 4

# Exhaust a small domain or sample more candidates.
cargo run --release -- exact --voters 9 --examples 2
cargo run --release -- simulate --model rankings --candidates 5 --voters 31

# Voters on a left–right line. Does RCV-IRV miss the Condorcet winner in a crowded field?
cargo run --release -- simulate --model spatial --candidates 10 --voters 101 --event condorcet-miss --method rcv-irv

# STAR versus instant runoff. Strict stars give an unambiguous order.
cargo run --release -- simulate --method star --against rcv-irv --candidates 4

# Optional sensitivity model. Repeat the stars model and order tied groups.
cargo run --release -- simulate --model seeded-stars --method star --against rcv-irv --voters 5 --trial 116

# Three distinct winners. The second run excludes decision tiebreaks.
cargo run --release -- simulate --event three-winners --candidates 3 --voters 5
cargo run --release -- simulate --event three-winners --candidates 4 --voters 11 --no-tiebreaks

# Study ties with equal scores allowed. Compare Approval and STAR.
cargo run --release -- simulate --model stars --event tie --method star --voters 10
cargo run --release -- simulate --model stars --method approval --against star --cutoff 4
cargo run --release -- simulate --event reversal --examples 2
cargo run --release -- simulate --trial 159
cargo run --release --example strategy

# Check criteria and save a result.
cargo run --release -- simulate --event condorcet-miss --method plurality
cargo run --release -- simulate --event removal --method star
cargo run --release -- simulate --model rankings --event upward
cargo run --release -- simulate --model rankings --event downward --json > study.json
cargo run --release -- replay study.json
```

The command-line program and library share [the same counting functions](src/lib.rs). Try `cargo run -- simulate --help` for options. A `Profile` JSON file contains `candidates`, `kind` and `rows`. Candidate IDs start at 0 for A. Write one row per voter.

| Kind | One valid three-name row | Interpretation |
| --- | --- | --- |
| scores | `[5,0,3]` | A gets five stars, B zero, C three. Approval uses the named cutoff. |
| rankings | `[0,2,1]` | A over C over B. Use each ID exactly once. No invented scores. |
| approvals | `[1,0,1]` | Approve A and C. |
| choices | `[2]` | Choose C alone. |

A scores profile may also hold `rankings`: one strict ranking per row, best ID first, such as `[2,0,1]` beside `[4,0,5]`. A ranking may order equal stars but never contradict them. STAR and Approval then read the stars. RCV-IRV, Ranked Robin, Plurality and the Condorcet and majority checks read the rankings. The `spatial` model fills in both.

## Read the evidence

| Report | Question |
| --- | --- |
| [Start here](LEARN.md) | What can a simulation teach, and what can’t it? |
| [Run a simulation](SIMULATE.md) | Seven experiments to try in the browser |
| [Voters on a line](SPATIAL.md) | Which methods miss the Condorcet winner as the field grows? |
| [Voter models](MODELS.md) | How realistic are the invented voters? How often does nobody beat every rival? |
| [Ranked comparison](RANKED.md) | How do tiebreaks affect the disagreement rate? |
| [Scores and ranks](SCORES.md) | Can identical orders yield different STAR results? |
| [Criteria](CRITERIA.md) and [examples](EXAMPLES.md) | Which cases demonstrate a failure? Which act as controls? |
| [Monotonicity](MONOTONICITY.md) | When can raising the winner or lowering a loser reverse a result? |
| [Strategy](STRATEGY.md) | When does switching a single ballot help or backfire? |
| [VSE replication](VSE.md) | Why did a published result change after a polling fix? |
| [Study design](STUDIES.md) and [future research](RESEARCH.md) | How should we measure frequency, welfare and strategy? |
| [Tests](TESTS.md) and [20 reference cases](CASES.md) | What was independently checked against the [STAR Voting Library](https://github.com/masiarek/star-voting-library)? |
| [Rebuild and verify](CONTRIBUTING.md) | How do I run the tests and rebuild the website? |

## Scope

The [two-method finder](STAR_IRV.md) defaults to distinct scores. With seven to ten candidates it switches from distinct scores to [left-to-right order within ties](TIED_SCORES.md). The `left-to-right` model preserves the original column order inside each equal-score group. The opt-in `seeded-stars` model draws exactly the same scores as `stars`. After all rows are drawn, it makes a separate Fisher–Yates shuffle per voter and stable-sorts candidates by descending score. This preserves each strict comparison and supplies a repeatable order within ties. The [sensitivity check](STAR_IRV.md#equal-stars) keeps STAR scores fixed and tests all compatible rankings for small profiles. The separate [exact count](STAR_IRV.md#how-many-cases-exist) covers three candidates and five voters with distinct stars.

The default is to stop on unresolved ties. Numerical tiebreaks are recorded. `--no-tiebreaks` filters decided event counts. If any scores tie, RCV-IRV needs an explicit ranking for each voter. Independent whole-star draws in `stars` permit ties. The `strict-stars` model samples without replacement within each ballot and allows up to six names. Uniform complete `rankings` support up to 26. The `spatial` model places voters and candidates on a line and gives each voter 0–5 stars and a strict ranking by distance, for up to 26 names. [Voters on a line](SPATIAL.md) states its exact rules. The `clustered` model places voters in groups on a two-issue map, and `map` uses one group on the same map. [Voter models](MODELS.md) states their rules and compares how often each model produces an election with no Condorcet winner. Exact enumeration and the two monotonicity searches cover three complete ranks. Generated simulation runs use one fixed field size at a time. A run shares its trials among all processor cores, and `--threads` sets how many; the report never depends on it. The browser simulator accepts smaller plans than the command line. Version 1 derives each stream from the seed plus the trial number. For independent batches of the same size, separate seeds by at least the trial count to avoid overlapping streams. Preference profiles are synthetic. No personal voter data or operational use.

This prototype is available from GitHub under the [MIT licence](https://github.com/masiarek/election-search/blob/main/LICENSE). Code adapted from other projects is listed in the [third-party notices](https://github.com/masiarek/election-search/blob/main/THIRD_PARTY_NOTICES.md). Release defaults and the remaining [specification](FSD.md) are open for review. The separate [STAR Voting Library simulation requirements](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/06_Other/simulations/SIMULATOR_REQUIREMENTS.md) informed the design.
