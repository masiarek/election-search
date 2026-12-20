# How often does each method pick the better winner?

If you want the candidate who beats every rival one-on-one, [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) found that person **99.13%** of the time and [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) **97.25%** in one comparison. Both percentages use the same 8,257 simulated elections. The result depends on the question and how we create the ballots.

## Pick a test before looking at the winner

Choose **Different winners** to focus on disagreements. Every row uses the same elections for both methods. A different test can change which elections qualify.

<div data-study id="benchmark">Loading the paired results. The worked example below uses 17 voters and three candidates.</div>

## Read one comparison

We drew 10,000 elections with three candidates, 17 voters and distinct scores. Both methods decided 8,881 of them. In 8,257, a candidate beat each rival in a separate vote. That candidate is the **[Condorcet winner](https://plato.stanford.edu/entries/voting-methods/)**. STAR elected that person 8,185 times. RCV-IRV did so 8,030 times.

Of the 279 disagreements with a Condorcet winner, **STAR chose that candidate 217 times and RCV-IRV 62 times**. A head-to-head win asks which candidate more voters prefer. A large gap in stars and a one-star gap each count as one preference.

**Change the goal.** If the goal is the highest total number of stars, STAR matched 6,981 of 8,386 unique score leaders. RCV-IRV matched 6,752. The STAR runoff can overturn a lead in stars. A [voter satisfaction study](VSE.md) asks a different question about how much value voters get from the winner under a model of their preferences.

[Play a five-voter case favoring STAR](STAR_IRV.md?candidates=3&voters=5&trial=8#replay) · [Play a case favoring RCV-IRV](STAR_IRV.md?candidates=3&voters=5&trial=3#replay) · [Change the number of candidates](CANDIDATE_COUNT.md#chart)

## When no one beats every rival

[Schulze](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/cycle_resolution.html) compares the strongest paths of victories between candidates. A candidate who beats everyone directly must win under Schulze. That agreement follows from the rule. The interesting check is what happens without a Condorcet winner.

**BV2330 · Eleven voters, three different answers.** Read this cycle clockwise in your head. A beats C 7–4. C beats B 7–4. B beats A 6–5.

| Route | Strength of each win | Weakest win |
|---|---|---:|
| A → C → B | 7, then 7 | 7 |
| B → A | 6 | 6 |
| A → C | 7 | 7 |
| C → B → A | 7, then 6 | 6 |

The [winning-votes version of Schulze](https://aso.icann.org/wp-content/uploads/2019/02/schulze1.pdf#page=12) measures a win by the number on the winning side. A path is as strong as its weakest win. A has the stronger paths against both rivals and wins under Schulze. STAR elects B over A, 6–5. RCV-IRV eliminates A and all three ballots transfer to C, who wins 7–4.

[![B wins the STAR runoff and C wins RCV-IRV after receiving all three transfers.](docs/comparisons/strict-stars-3-11-1274.svg)](STAR_IRV.md?candidates=3&voters=11&trial=1274#replay)

[Trial 1274](STAR_IRV.md?candidates=3&voters=11&trial=1274#finder) · [BetterVoting · BV2330](https://bettervoting.com/dbtr8y/results) · [Full tabulation](docs/cases_tabulated/bv2330_dbtr8y_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-3-11-1274_tabulated.txt)

In the 17-voter comparison above, 624 paired decisions lacked a Condorcet winner. Schulze chose one winner in 188 of them. STAR matched 128 times, RCV-IRV 96. The other 436 had multiple Schulze winners. We keep ties out of the single-winner rates. An agreement with Schulze measures agreement with a particular way of resolving pairwise comparisons. It cannot establish which candidate people would be happiest with.

## Are we comparing the same preferences?

[Three to five candidates](FIELD_EXAMPLES.md) · [Exactly six](SIX_CANDIDATES.md) · [Seven to ten](ABOVE_SIX.md)

- **Distinct scores.** Each voter draws from 0 through 5 uniformly without replacement. Sorting gives an unambiguous ranking. This removes equal support from the experiment. It works for up to six candidates.
- **Equal stars.** Draw every score independently. STAR keeps equal scores. In a runoff, a voter who scores the finalists equally gives neither a preference vote. Our RCV-IRV simulation needs a complete order. Left to right puts the earlier column first within each tie. Seeded order shuffles separately for each voter and keeps that order within ties. Both include zero-star candidates. Neither discovers what a voter really meant.
- **A line.** The [spatial model](SPATIAL.md#the-voter-model) ranks by distance before rounding to stars. It supplies an underlying preference even where two candidates receive equal scores. The table reports checks on both sets of information.
- **Count ties.** An ordering rule for equal scores on one ballot never breaks a tie for last in an RCV-IRV round. We stop there. STAR uses its numerical tiebreaks and stops before a draw. Neither incomplete rankings nor exhausted ballots occur in this study. Local rules for marking the same rank twice vary. [New York City](https://www.vote.nyc/RankedChoiceVoting) stops at a duplicate rank. [Portland](https://www.portland.gov/elections/question-categories/rcv-questions) can skip it. The simulator supplies distinct rankings before counting.

**One shortcut can change the conclusion.** With three candidates, 17 voters and equal stars, changing only the ordering rule switched the RCV-IRV winner in 2,775 of 8,191 trials decided under both orders. STAR kept the same result throughout. [Compare the original scores and completed rankings](BEST.md?model=seeded-stars&voters=17&candidates=3#benchmark) or [inspect the tied ballots](TIED_SCORES.md).

## Check the numbers

Each setting uses 10,000 synthetic elections with seed 42. A pairwise win requires more preferences for one side than the other. Equal scores give neither side a preference. With ties, a pairwise winner can have less than half of all ballots. “Most stars” requires a unique leader. The finder’s “more stars” test compares only the two winners. These tests answer different questions.

[Study design and sampling limits](CANDIDATE_COUNT.md#how-the-study-works) · [Rust calculation](examples/benchmarks.rs) · [Library Schulze implementation](https://github.com/masiarek/star-voting-library/blob/1777b14f621ef7ca71eb38aa2f20fae98ca5be76/05_Ranked_Robin/02_Examples/voting_lab/schulze.mjs) · [Counts for every setting](reference/benchmarks.json)
