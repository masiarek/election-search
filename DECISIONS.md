# Five decisions for a first release

**Owner review requested.** These are recommendations for a first version. A research prototype is authorized. Release defaults and interpretations remain open. It is fine to start with one question and change the plan after seeing a worked count.

<a id="d1"></a>

## 1. Which result should come first?

**Recommendation — a small example that someone can check by hand.** Start with “Find three candidates and at most nine voters where [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) and [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) disagree with no decision ties.” The [Avi and Brook case](EXAMPLES.md#same-rankings) sets a clear standard. Add known [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) reversals and ties to the same catalog.

Show [a frequency table](PILOT.md) beside the cases. Start with three names and keep four and five names available separately. Sort examples by simplicity within each field size.

<a id="d2"></a>

## 2. What counts as the same election?

**Recommendation — keep the source and every conversion visible.** For the two ranked methods, compare identical rankings. For STAR versus [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html), score once and show several approval cutoffs. Use direct approval marks when available.

**Comparison update · 20 December 2026.** FR-02 and FR-15 preserve the original scores. A named [ordering rule](TIED_SCORES.md) supplies only missing comparisons for a separate sensitivity study. The finder switches from distinct stars to left-to-right order above six candidates. Earlier columns can benefit, so report both the assumption and what changes under an alternative. FR-16 includes [separate pairwise views](REPORTING.md#large-fields) for stars and assigned rankings.

The alternative is to start with an underlying model of voter preferences and generate separate ballots per method. It enables behavioral research but adds assumptions about how voters use stars and what they approve. Rankings by themselves cannot tell us those answers.

<a id="d3"></a>

## 3. What should happen when a tie survives?

**Recommendation — report the unresolved tie first.** Run each named method’s numerical rules. If a supplied lot order exists for a reference case, replay it explicitly in a separate result. Report how many decisions needed that order.

Alternatives include taking a reproducible random draw or exploring every legal tie outcome. A draw permits a single-winner comparison with extra assumptions. Exploring all paths can reveal whether a tie matters but may be expensive. No jurisdiction’s tie rule is assumed.

<a id="d4"></a>

## 4. What kind of frequency would be useful?

**Recommendation — report a simple baseline and a sensitivity check.** Compare 9 and 10 voters with two Approval thresholds. Run the same electorates through each method. Keep the [tiny worked model](STUDIES.md#four-outcomes) as an independent test.

If the real question is how voters might behave in public elections, select a defensible model and evidence for it first. A simulation of independent random scores cannot establish a real-world rate.

<a id="d5"></a>

## 5. How will someone use a discovery?

**Recommendation — a reusable Rust library, a command-line client and a portable result.** A discovery should be easy to share as a Markdown explanation plus a machine-readable replay file. A small approved example could become a Library test case after a separate review.

**Prototype update · 19 December 2026.** The [browser simulator](SIMULATE.md) runs the Rust library compiled to WebAssembly. Newcomers can run small experiments, compare their estimates with an exact reference for two ranked methods, inspect the ballots and share the settings. The command-line client supports larger runs, full exact reports and saved replays. The browser and command-line results are [checked together](CONTRIBUTING.md#rebuild-the-browser-simulator). This affects FR-08, FR-10 and FR-16.

## Release boundary

- **A · Demonstrate.** Reproduce known answers, count the five methods on compatible inputs, inspect tie paths, search small ranked elections and save a replay. Verify the example independently.
- **B · Measure.** Approve the generator, model, budgets and reporting conventions. Add seeded sampling, score searches and paired rate tables.
- **C · Investigate.** Approve formal definitions for changes to ballots and candidate sets. Add reduction of examples and independent confirmation.
- **Later.** Voter models beyond the [one-dimensional spatial model](SPATIAL.md), [strategy and satisfaction studies](RESEARCH.md), [Score voting](https://masiarek.github.io/star-voting-library/06_Other/Range/index.html) as a sixth method and multi-seat methods require separate goals and tests.

The prototype already samples complete rankings, two kinds of uniform score ballots and voters on a left–right line. The owner can accept, amend or defer each release decision. Record a date, reviewer, chosen option, reason and affected requirements before changing its status. Open engineering choices include supported integer limits, the random generator and its version, output schema, crate name and performance targets. The licence was settled on December 22, 2026: [MIT](https://github.com/masiarek/election-search/blob/main/LICENSE).

[Read the functional specification](FSD.md) · [See the tests](TESTS.md) · [Suggest a change on GitHub](https://github.com/masiarek/election-search/issues)
