# How we would know the result is right

A correct winner can hide a wrong count. [C12](CASES.md#c12) elects Ada even under a mistaken rule that picks the wrong second finalist. A check of the winner alone would miss the defect.

[See how two counts of C12 pick different finalists](EXAMPLES.md#four-candidates-on-11-stars)

**Compare C03** · [BetterVoting · BV2313](https://bettervoting.com/rvp9tj/results) · [Full tabulation](docs/cases_tabulated/bv2313_rvp9tj_tabulated.txt)

## Evidence

On 19 December 2026, we ran **24 selected checks against the existing Rust [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) counter**. All passed. We also ran its command-line report for each of the 12 cases and inspected the decision paths. The selected input files correspond to the pinned Library YAML sources. This is evidence about the existing counter on those inputs. The prototype has its own [Rust integration tests](tests/research.rs). This is partial evidence for the proposed acceptance suite.

| Item | Status | Scope |
| --- | --- | --- |
| [C01–C12](CASES.md#c01) · STAR | 12 of 12 winner checks passed | Existing Rust results compared with the answer keys |
| [C01–C12](CASES.md#c01) · reference counts | 12 of 12 count checks passed | Candidate totals, finalist membership, runoff votes, Equal Support and the tied group and deciding measure reported for each tied stage |
| [C13–C20](CASES.md#c13) · other methods | Adapted examples checked in Rust | C14 and C15 complete the last unranked name. C18 uses single elimination. C19 and C20 stop at a tie. |
| Election Search · FT-01 through FT-19 | Proposed acceptance suite | Partial coverage. Reporting, filtering, profile limits and replay remain under review |

Election Search uses the [same STAR code pinned to one GitHub revision](#what-is-the-pinned-star-crate). It checks [derived score rows and totals](reference/star.json) for all 12 cases. C08, C09 and C12 stop before an external lot and C11 uses the source’s blank-as-zero convention. The other nine select the expected winner. Applying the Library lot order is tested in the upstream suite. The [browser simulator](SIMULATE.md) runs the same library compiled to WebAssembly. [A cross-check](tools/check_wasm.mjs) confirms on 17 plans, three of them spatial, that its rates, exclusion reasons, example ballots and before-and-after counts match the command-line client. The [strategy experiment](STRATEGY.md) uses a separate Rust example. The [30,000-trial pilot](PILOT.md), [exact nine-voter arithmetic](RANKED.md), [monotonicity counts](MONOTONICITY.md) and [independent VSE recount](VSE.md) have separate verification paths.

**Open work** includes [direct weighted profile input](#what-is-direct-weighted-profile-input), named lot-order replay in the client, general reduction, cross-version replay migrations, preference models beyond [one dimension](SPATIAL.md) and a broader strategy search. Replay reruns the plan and checks hits, eligible elections, reasons for exclusion and any saved examples. It also checks totals when zero examples were requested or no elections matched. It does not certify every field in a report.

The reference count comparison does not check every intermediate tiebreak value. FT-05 adds this obligation. The selected cases deliberately exercise unusual behavior. Their proportions are unsuitable for estimating frequencies.

[Reproduce the checks](CONTRIBUTING.md#repeat-the-rust-checks) · [Reference register](CASES.md) · [Machine-readable list](reference/cases.json)

The [disagreement finder](FIND.md) tests E11 as part of FT-16. In [trial 73](FIND.md?mode=three&size=3-5&trial=73#finder), STAR, [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) and [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) must elect A, B and C. Excluding decision tiebreaks removes this trial and [trial 4,439](FIND.md?mode=three&size=3-5&trial=4439#finder), which only needs a Ranked Robin tiebreak among these three methods. [Trial 3,844](FIND.md?mode=three&size=4-11&trial=3844#finder) still qualifies with four candidates. Test successive hits, replay, score totals, matchups and report inputs for every preset. The [optional independent recount](REPORTING.md#where-the-numbers-come-from) requires network access and is separate from CI.

## What is the pinned STAR crate?

A **crate** is a Rust software package. [star-tabulation](https://github.com/masiarek/star-tabulation) is the public library that counts STAR ballots. Election Search generates the voters, passes their scores to that library, then compares the result with the other four methods. Two programs using the same code can repeat the same mistake. The [independent Python count](tools/pilot.py) checks the Rust results using a separate implementation.

**Pinned** means [our dependency list](https://github.com/masiarek/election-search/blob/main/Cargo.toml) specifies [one exact GitHub revision](https://github.com/masiarek/star-tabulation/tree/40ef9c387138b923dd7a38f0b6a46416f75f9077). When the library changes, this study keeps using the original code until we deliberately update it. Cargo downloads the source directly from GitHub. As of 19 December 2026, this crate is available on GitHub and has no release on [crates.io](https://crates.io/), Rust’s public package registry.

To use the same revision in another Rust project, run this in its project folder. [Cargo’s Git dependency guide](https://doc.rust-lang.org/cargo/reference/specifying-dependencies.html#specifying-dependencies-from-git-repositories) explains how the revision works.

```sh
cargo add star-tabulation --git https://github.com/masiarek/star-tabulation --rev 40ef9c387138b923dd7a38f0b6a46416f75f9077
```

## What is direct weighted profile input?

A **profile** is the collection of ballots in one election. A **weight** here is the number of voters who filled out an identical ballot. Each voter still contributes one ballot. In [case C03](EXAMPLES.md#a-star-result-worth-investigating), five voters submit just two kinds of score ballots.

| Voters | Ann | Bob | Carl |
| ---: | ---: | ---: | ---: |
| 3 | 5 stars | 4 stars | 3 stars |
| 2 | 0 stars | 3 stars | 5 stars |
| **Total stars** | **15** | **18** | **19** |

**Direct input** would let you enter these two rows with counts of 3 and 2. Today the Election Search command reads [five individual rows](reference/ann.json). The web page can already group matching ballots for display. [FR-01](FSD.md#inputs-and-rules) calls for the two forms to produce identical counts.

The STAR crate already accepts grouped ballots. Try this in `src/main.rs` after adding the crate above. Bob beats Carl 3–2 because the three voters in the first row prefer Bob.

```rust
use star_tabulation::{Ballot, Contest, TieFloor, tabulate};

fn main() {
    let contest = Contest::new(3, vec![
        Ballot::times(3, vec![5, 4, 3]),
        Ballot::times(2, vec![0, 3, 5]),
    ]).with_floor(TieFloor::Irresolute);
    let result = tabulate(&contest).unwrap();
    assert_eq!(result.total_scores, vec![15, 18, 19]);
    assert_eq!(result.winner, 1);
    println!("Winner: {}", ["Ann", "Bob", "Carl"][result.winner]);
}
```

Run `cargo run` in that project. To compare the expanded ballots, run `cargo run --release --locked -- count reference/ann.json` in Election Search.

## Acceptance tests

Each row is a proposed test with a positive control and a boundary or failure check. The story and requirement columns provide the traceability register. IDs belong to this project. No change to the STAR Secure specification is implied.

| ID | Story and requirement | Positive observation | Boundary or failure to detect |
| --- | --- | --- | --- |
| FT-01 | US-01 · FR-01 | Expanding C01 into nine rows or using weights 4, 3, 1, 1 gives the same totals and counts. | Reject a repeated ID, missing column, score of 6, zero weight or arithmetic overflow. |
| FT-02 | US-01 · FR-02 | C04 and C05 give identical rankings but different stars. Changing the C01 approval cutoff from 3 to 4 changes Brook’s total from 9 to 2. | Do not create stars from a ranking or quietly split equal ranks for a strict count. Reject an unnamed blank policy in C11. |
| FT-03 | US-04 · FR-03 | Reproduce C01, C02, C13 and C16 by their declared methods. On C01’s strict projection get Avi by [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) and Brook by [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) (RR). | Detect the wrong second finalist in C12 even if Ada wins. C17 must use tied-group margins before full-field margins. |
| FT-04 | US-02 · FR-04 | C06 uses head-to-head. C07 and C10 use five-star counts. C08 and C09 need lots. C19 reaches both margin checks. | Withhold the lot in C09 and return unresolved. In C18 flag a policy mismatch if the reference uses batch elimination. |
| FT-05 | US-02 · FR-05 | In C11 see two tied decisions. In C12 record four candidates narrowing to three before five-star scores and the final lot. | Fail a report that says the five-star check decided C08, or that the first-place tie in C14 required elimination. |
| FT-06 | US-01 · FR-06 | C01 matches E1. C02 matches E2. C03 matches E2, E4 and E5. C01 with a 4-star cutoff matches E6. | C09 cannot be an E2 reversal. C16 has no Condorcet winner, so E4 is ineligible. C01 with a 3-star cutoff has no E6 disagreement. |
| FT-07 | US-01 · FR-07 | Exhausting the grouped three-name, seven-voter strict domain visits 792 profiles once each. | A cap of 791 reports incomplete, even if no match has appeared. A first hit has no frequency claim. |
| FT-08 | US-04 · FR-08 | Replay C02 from saved ballots with the generator disabled. Reordering the input rows preserves all substantive results. | Change a stored total, lot order, rule version or required field. Locate the discrepancy or refuse unsupported replay. |
| FT-09 | US-03 · FR-09 | Reproduce the same source electorates and index-to-trial mapping with one worker and multiple workers. | Fail a paired study that advances a different generator for each method. |
| FT-10 | US-03 · FR-10 | Reproduce the [four outcomes](STUDIES.md#four-outcomes) with four, two and two ties. In C07 and C08 five-star is tried twice and decisive once. | Undefined denominators stay undefined. Combining the two ordered split trials into one without its multiplicity produces the wrong rate. |
| FT-11 | US-02 · FR-11 | Recount C03 after deleting Carl. Ann replaces Bob. Verify C14 and C15 with the explicit strict completion for E8. | Deleting Ann leaves Bob elected. Changing Y’s order relative to Z invalidates a proposed pure raise of X. |
| FT-12 | US-02 · FR-12 | Start from three copies of every ballot in C02. Removing a complete copy keeps the same leader and reversal. | Reject a reduction leaving only identical ballots. Keep the original count and trial weight. No smallest claim from a local search. |
| FT-13 | US-04 · FR-13 | Compare all mandatory cases for the supported profile with the pinned counts and record mismatches by field. | Remove one mandatory fixture or change a finalist in the expected answer. An empty suite cannot pass. |
| FT-14 | US-04 · FR-14 | A complete run reports valid accounting for each trial. A stopped run retains a partial summary and stop reason. | Inject a lost runoff vote, mismatched voter total or failed required baseline. Suppress a successful rate report. |
| FT-15 | US-02 · FR-15 | On C01, Brook wins STAR and Avi wins the strict ranking count. Changing seven second-place scores to 1 preserves ranks and changes STAR. | Reject a silently broken 5, 5, 1 tie or a strict seven-name projection. With [explicit assumptions](TIED_SCORES.md), preserve all scores, reproduce the seven-name order and count all eight orders for the three tied ballots. |
| FT-16 | US-03 · FR-16 | Reproduce both columns of the nine-voter report. Request 0, 1 and 3 examples and compare totals. C20 has a [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) tie. | Count each excluded trial once. A zero denominator has no percentage. |
| FT-17 | US-02 · FR-17 | Check the 17-voter pair in both directions and both exact weighted counts. | Changing another pair or counting every possible edit as a new original election must fail. |
| FT-18 | US-04 · FR-18 | Compare published and recomputed election-level gains at fixed precision. Distinguish the two aggregation rules on an unequal-gap example. | Detect a different winner, missing seeds or zero gain over random. |
| FT-19 | US-01 · FR-19 | Keep the failure and control for removing Carl and Ann. Classify individual gains and losses using frozen preferences. | An unfinished search cannot certify a method. A changed winner alone does not establish a strategic gain. |

## Invariants to check on every run

- In a STAR runoff the two vote totals plus Equal Support equal voter weight. Each candidate’s total is between zero and five times voter weight.
- For any complete pairwise comparison, both directions plus the equal count equal voter weight. A strict Condorcet winner must be elected by RR.
- In each RCV-IRV round, active votes plus inactive ballots equal initial voter weight. Eliminated candidates cannot receive later transfers.
- In Plurality the sum of counted first choices equals the number of valid votes. A tied maximum requires an explicit decision.
- A candidate’s approvals cannot exceed voter weight. The sum across candidates can.
- Permuting names while carrying candidate IDs and any lot order along must permute the result. Reordering the input rows cannot change an outcome.
- A reversal, a Condorcet miss and a tie are separate events. Never add overlapping event counts to estimate “any unusual election.”

## What to do when counts disagree

First compare the ballot interpretation and the tie policies. If those agree, locate the first differing total or decision. Save both traces and the smallest reproducible synthetic input available. Classify the result as a conversion problem, rule difference, implementation defect, reference issue or open question. Preserve the original pinned expectation until someone reviews a proposed correction.

For each future run retain the test ID, software revision, rule and data revisions, exact inputs, expected and actual observations, result, reviewer and any unresolved question. Passing the tests demonstrates behavior on the checked examples. It does not prove every possible election correct.
