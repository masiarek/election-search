# Functional specification

**Proposal 0.1 · Single-winner elections · Draft with a limited Rust prototype**

The proposed Rust library would accept a question, produce a checkable example, and later estimate how often the same event occurs under a specified model. “Shall” defines a proposed acceptance condition. Use [the status register](TESTS.md#evidence) to separate implemented checks from the longer-term requirements.

## People and questions

| ID | As a reader I want to… | I will know it works when… |
| --- | --- | --- |
| US-01 | Find a small example for a lesson | I can explain both winners on paper using the same input. |
| US-02 | Check a surprising result | I can see every round, tie and allowed ballot change. |
| US-03 | Compare how often events occur | I can see the model, exclusions, raw counts and uncertainty. |
| US-04 | Check a new Rust implementation | I can replay a reference case and locate the first differing step. |

## Proposed first release

Start with **a Rust library and a small command-line client** that can inspect a case, search a bounded set of rankings and replay a saved result. Provide a catalog of known examples. The documentation website is a reader for the proposal, with a small [browser simulator](SIMULATE.md) that runs the same Rust library. Large browser runs, multi-seat rules, real voter records and administrative election procedures are outside this release.

| Step | A reviewer can do this | Requirements |
| --- | --- | --- |
| A · Compare and find | Reproduce [Avi and Brook](EXAMPLES.md#same-rankings), find another disagreement, open the [runoff reversal](EXAMPLES.md#runoff-reversal) and inspect a tie | FR-01 through FR-08, FR-13 through FR-16 |
| B · Measure | Run matched [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) and [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) studies and compare tie and reversal rates | FR-09, FR-10, FR-16 through FR-18 |
| C · Investigate | Find, reduce and recheck two-election counterexamples | FR-11, FR-12, FR-17, FR-19 |

Step A includes counting and searching stored cases for all five methods. Its first exhaustive search is limited to complete strict rankings. Sampling, generated score searches and automated changes to elections can wait for B and C. A prototype may try a fixed study from a later step early. Production scope and research assumptions remain open.

## Inputs and rules

**FR-01 · Validate a profile.** A profile is the set of ballots for one contest. The library shall accept synthetic profiles with at least two distinct candidate IDs, one seat, at least one voter and positive whole-number ballot counts. Names are display labels. Repeated rows and their weighted equivalents must count identically. Reject duplicate IDs, unknown candidates, missing fields, invalid weights, incompatible rules, scores outside 0–5 and totals that exceed the supported range. Report the field and reason. Never silently round or truncate.

**FR-02 · Preserve the evidence.** The library shall keep the original representation, effective representation and conversion rule with every count. Equal scores, an omitted name and an explicit zero have different meanings. A reference adapter may apply a named source rule such as blank-as-zero, retain the original marker and log the conversion. Unhandled forms must be reported as unsupported.

| Input | Eligible counts in the first release | Boundary |
| --- | --- | --- |
| Complete strict ranking | [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) (RR) and [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) | The two ranked methods receive the identical order. No automatic scores. |
| Complete rankings allowing ties | RR | A tied pair gives neither candidate a preference vote. Strict RCV-IRV reports an incompatible input. |
| 0–5 whole stars for each candidate | STAR directly, RR by ordering scores, RCV-IRV only for a strict order, Approval by a stated threshold | Equal scores stay equal. No alphabetical tie splitting. |
| One choice per voter | Plurality (choose one) | A complete strict ranking supplies its first choice. Scores need a unique top mark. |
| Approve or leave unapproved for each candidate | Approval directly | The voter may approve all, some or none. No ordering within either group. |

**FR-03 · Count by a named rule.** The library shall return a winner or an explicit unresolved result, the rule version and the evidence below. Count comparisons using whole voters and integer star totals. Candidate IDs remain fixed across methods.

| Method | Proposed rule | Required evidence |
| --- | --- | --- |
| RCV-IRV | Count the highest remaining name on each ballot. Elect a candidate with more than half the active votes. Otherwise eliminate one lowest candidate and repeat. | Starting votes, active and inactive counts, totals, eliminated candidate and transfers in each round. A tie for last that needs a decision must be visible. |
| Ranked Robin | For each pair count voters preferring each side. Award two units per win, one per draw and zero per loss, equivalent to one point and half a point. Maximize the total. | Both directions of each comparison, equal preferences, wins, draws, points and any tiebreak margins. |
| STAR Voting | Add stars. Advance the top two. Each voter backs the finalist scored higher. Equal scores count as Equal Support and add to neither finalist’s runoff total. | Totals, five-star counts, finalists, pairwise table, both runoff counts, Equal Support and decision path. |
| Plurality | Count one top choice per ballot. The most votes wins. | First-choice totals and tied leaders. No transfers. |
| Approval Voting | Count each approval once for that candidate. The largest total wins. | Totals, number of voters, tied leaders, source of the approvals and cutoff if derived. |

## Tie decisions

**FR-04 · Resolve ties explicitly.** A tie is decision-relevant when it blocks selection, elimination or the choice of winner. The library shall apply the selected policy only to the affected group and retain other numerical ties as observations. Two tied score leaders occupying both available slots need no selection tiebreak. A three-way tie spanning the two slots does.

| Decision | Proposed order after the primary count ties |
| --- | --- |
| STAR finalist selection | Head-to-head matchups won within the tied group, then number of five-star scores, then the configured final step. For a two-way comparison use preference votes. A drawn matchup adds no win. |
| STAR runoff | Total stars, then five-star scores, then the final step. |
| Ranked Robin | Sum signed head-to-head margins against the initial tied leaders, then against the full field for those still tied, then the final step. A signed margin is votes for minus votes against. |
| RCV-IRV | For the proposed single-elimination rule, a tied minimum or a tied final uses the final step. Batch elimination and prior-round rules require separate profiles. |
| Approval and Plurality | Tied top total goes directly to the final step. |

At each step fill only the slots that can be settled. Pass just the group spanning the remaining cutoff to the next step. A **lot** is a recorded priority order. The proposed research default stops as unresolved if the last numerical check ties. A named replay profile may use a supplied complete priority order, favoring the earliest remaining candidate for selection and eliminating the latest for a tied last place. Require a permutation of the candidate IDs. Never infer a draw from input column order. See [D3](DECISIONS.md#d3).

**FR-05 · Record each tie step.** Return the stage, round, affected slots, tied IDs, measure and value for each candidate, who advanced, who remains tied and which step settled the decision. Distinguish a step reached, a partial narrowing and a decisive step. Preserve the trace when the last step cannot decide. Keep “would need a lot” separate from “used a lot.” See [how to count ties](STUDIES.md#ties).

## Events

**FR-06 · Define a match before searching.** Each versioned event shall return yes, no or ineligible with a reason and the evidence supporting the verdict. Use the same definition for search, replay and frequency studies. Events may overlap. In the primary comparisons, exclude wins that require a lot and unresolved results. An explicit secondary report may include recorded lots.

| Event ID | Eligible cases | Match |
| --- | --- | --- |
| E1 · Ranked disagreement | Identical complete strict orders and two decided winners | RCV-IRV and RR elect different IDs. An optional “no tiebreaks” flag excludes any applied tie step. |
| E2 · STAR reversal | Unique star leader, determined finalists and unequal runoff votes | The other finalist beats the score leader. Report tied leads and tied runoffs separately. |
| E3 · Tie step | A named method and decision stage observed | A specified step was reached, narrowed the group, settled the tie or left it unresolved, as requested. |
| E4 · Condorcet miss | A unique candidate beats each other candidate head-to-head on the declared preferences and the method has a decided winner | A different candidate wins. When no such candidate exists, the test is ineligible. Report a cycle separately from a draw. |
| E5 · First-choice majority miss | A unique favorite on more than half of all ballots and a decided winner | The favorite loses. A tied top score gives no sole favorite on that ballot. |
| E6 · STAR versus Approval | One shared source electorate, declared scoring and approval rules and two decided winners | The winners differ. A second report compares each method’s own tie rate over all valid trials. |
| E7 · Losing candidate removal | Two valid counts, same voters, at least two candidates left, one original loser removed, retained marks unchanged | The original winner loses. Record the removed ID and both counts. |
| E8 · Raising a winner | Two valid counts with identical candidates, voters and weights. Only the original winner moves up, preserving everyone else’s order or scores | The original winner loses. Report the changed rows. A failed precondition invalidates the test. |
| E9 · STAR versus RCV-IRV | One complete score profile with distinct stars within each row and two decided winners | STAR and the strict ranking count elect different IDs. Keep the scores. |
| E10 · Lowering a loser | Two counts on the same voters and candidates. Move a single losing candidate down on one or more ballots without changing the order of others | That candidate wins the new count. Save the exact change. |
| E11 · Three different winners | STAR, RCV-IRV and Ranked Robin all decide on a shared profile with scores and unambiguous rankings. Apply the decision tiebreak filter to all three. | All three winning IDs are distinct. Count the trial once. |

A Condorcet winner is preferred to every rival head-to-head. Approval marks alone cannot establish a complete strict order. A study using a separate underlying preference order must identify that source. For E7, E8 and E10 require both counts to be free of decision tiebreaks in the initial study. Specify whether a trial is a pair of profiles or one baseline with several tested changes.

## Finding and replaying examples

**FR-07 · Bound the search.** The caller shall choose catalog lookup, complete enumeration within stated bounds, or seeded sampling. Accept method profiles, event filters combined with AND, candidate and voter bounds, allowed ballot forms, tie policy, maximum trials and maximum saved examples. Reject infeasible requests without starting when they exceed explicit limits. Report the number visited and a stop reason. Counting every profile is optional for finding a match and mandatory for claiming bounded absence.

**FR-08 · Replay the result.** Save a self-contained, versioned record of ballots, weights, transformations, rule IDs, any lot order, full counts, event definition and verdict. For generated data add the model, generator and version, seed, trial index and search bounds. Record the software revision. Replay shall work from the saved ballots without redrawing them and flag the first unexpected difference. Equal inputs must produce identical substantive records regardless of execution order.

A draft request for [the first story](EXAMPLES.md#same-rankings) could look like this. These are proposed fields, not a runnable command.

```json
{
  "mode": "enumerate",
  "ballot": "complete-strict",
  "candidates": 3,
  "voters": [3, 9],
  "methods": ["RCV-IRV", "Ranked Robin"],
  "event": "E1",
  "tie_policy": "stop",
  "no_tiebreaks": true,
  "max_trials": 5000,
  "max_examples": 1
}
```

An example result includes the input above, a stable case ID, the matched ballots, each method’s round or matchup evidence, and a stop reason such as “first match.” If a bound is reached early, report “incomplete.” If every admissible profile was checked, state the exact domain covered. No example found in a sample says nothing about impossibility.

## Frequency studies

**FR-09 · Pair the trials.** For a fixed study plan the library shall generate one synthetic electorate per trial and derive each method’s ballots from it using declared rules. Keep native ballot stress tests separate. Record voter model, parameter values, candidate count, voter count, rounding, cutoffs, treatment of ties and sampling unit. A repeated seed and generator version must reproduce each trial independently of worker count.

**FR-10 · Publish interpretable rates.** For each event and stratum, report attempts, invalid inputs, eligible cases, exclusions by reason, hits, denominator, rate, uncertainty method and stop condition. Show both the marginal rates and paired outcomes when comparing methods. A zero denominator gives “undefined.” A trial budget set before sampling must be independent of the number of interesting cases saved. [Study design](STUDIES.md) defines the arithmetic.

## Counterexamples

**FR-11 · Validate the change.** For a paired event, the library shall check the original, the changed profile, the allowed edit and all invariants before classifying the result. Save both traces. A failure to conserve votes or an impossible count is an implementation discrepancy and must be investigated separately from an election rule’s behavior.

**FR-12 · Reduce a finding.** Offer a deterministic attempt to remove voters or candidates and rerun the full predicate after each edit. Preserve the original, the reduced example and the edit log, including ties and required preconditions. Revert an edit that invalidates the event. Call an example “smallest” only after exhausting all smaller cases in a specified ordering and domain. Reduced examples never replace the original statistical trials.

## Reference checks and failure handling

**FR-13 · Verify the count.** Compare each supported method against a pinned, synthetic [reference case](CASES.md) using its exact rule profile. Compare intermediate quantities as well as winners. Report passed, failed, unsupported and incompatible-rule cases separately. A missing, empty or mismatched required case set fails the check. Preserve the expected answer independently of the implementation under test.

**FR-14 · Protect the study.** The library shall reject malformed ballots and unsupported configurations with a reason, use checked arithmetic, and stop on invariant violations or a failed required reference check. Preserve partial counts with their incomplete status. Never publish a successful estimate from that run. No participant identifiers, operational logs or live voting data enter the project.

## Specific research reports

<a id="fr-15"></a>

**FR-15 · Compare scores with ranks.** The [comparison](SCORES.md) shall derive each order by descending stars, record the original score row and reject an implicit split of equal scores. In a separately labeled [sensitivity study](TIED_SCORES.md), keep the stars unchanged, identify each assumed ranking and compare left-to-right with seeded order on identical ballots. Enumerate all orders through 4,096 combinations. Disclose when that check is skipped. Report the share lost to equal scores. Seven whole-star scores on a 0–5 scale cannot imply a unique strict order. Start from rankings only in a separately labeled sensitivity study. Show which assignments were tried and an example for each winner. Claim “every” or “none” only after exhausting the declared domain. Omitted names stay unknown.

<a id="fr-16"></a>

**FR-16 · Print examples beside the rate.** For each selected pair of the five methods, report differences over jointly decided elections, both unresolved, each side alone unresolved, and a second rate excluding all decision tiebreaks. Use the same simulated voters. Show counts, rules and exclusions. Default to three examples. Zero suppresses examples. If fewer exist, show how many were found. Sort by candidate count, voter count, distinct orders, distinct ballot rows and stable trial ID. Allow larger fields to be viewed separately. Print ballots with multiplicities, winner evidence, settings and replay IDs. The finder shall make every RCV-IRV round, majority threshold, active and exhausted totals and transfer available for inspection and export. Distinguish score comparisons from completed rankings in the pairwise table. Example selection must never stop a frequency run. Check [the nine-voter benchmark](RANKED.md).

For E11, [find the next example](FIND.md) in trial order and let the reader replay it. A pair search can require the third method to decide for display. State that extra filter beside the result. Keep frequency denominators specific to each question. The [full report](REPORTING.md) must identify the two finalists, tie decisions, runoff totals, pairwise comparisons and every elimination. Preserve the input and indicate which counter produced each section.

**FR-17 · Separate directions and search units.** The [monotonicity study](MONOTONICITY.md) shall report E8 and E10 over decided starting profiles. One original election may qualify in both directions. Test a single candidate at a time. Preserve voter weights, other names’ relative order and other candidates’ scores as appropriate. Count a baseline once per direction. Show the original and changed rows, number of voters changed, counts and which opponent changed. A tied endpoint is excluded in the decision-free study. A limited search means unknown unless a valid witness was found. Also report rates per attempted edit separately if requested.

**FR-18 · Compare satisfaction.** Report candidate utilities, model, information available to each voter, ballot mapping, common eligible trials, exclusions, winner utility, best utility and expected utility under uniform random choice. Distinguish the average of normalized gains from the ratio of aggregate gains. Define zero-denominator handling. An [independent replication](VSE.md) shall pin the upstream version and inputs, check winners before utilities, compare the published precision, flag changes and retain aggregate evidence. Keep external tie policies separate.

**FR-19 · Organize criterion tests and strategic changes.** The [criteria register](CRITERIA.md) shall distinguish a counterexample, a passing control, inapplicable inputs, an unfinished search and a bounded negative result. Include method version and reason for each. For [strategy](RESEARCH.md), keep underlying preferences fixed, specify who can change which marks using what information and classify benefit, harm or no change at voter and election levels. Separate a search with perfect information from the observed success of a preselected tactic.

## Proposed Rust boundaries

One Rust library would expose validation, counting, event evaluation, search, replay and aggregation as separate operations. A small command-line program would handle files and progress. The library should take structured data and return records without writing to the terminal. JSON would be the replay format. A separate adapter could export a synthetic example to the STAR Voting Library’s YAML format after review.

Reuse [star-tabulation](https://github.com/masiarek/star-tabulation/tree/40ef9c387138b923dd7a38f0b6a46416f75f9077) for STAR after testing the adapter. Its default contest uses column order as a last resort. Explicitly select the study policy. Check that an unresolved tie returns enough detail for FR-05 before relying on that path. Keep the Python library as a separate reference. Published criteria, test data and the software under test must remain independently reviewable.

[Read the acceptance tests](TESTS.md) · [Review the five decisions](DECISIONS.md)
