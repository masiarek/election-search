# Seven to ten candidates

**Seven candidates must share six possible star scores.** [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) keeps the equal scores. To run [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) on the same voters we need a strict ranking for this experiment. How much of the result comes from the order we supply?

Choose a field size · [3](FIELD_EXAMPLES.md#3-candidates) · [4](FIELD_EXAMPLES.md#4-candidates) · [5](FIELD_EXAMPLES.md#5-candidates) · [6](SIX_CANDIDATES.md#6-candidates) · [7](ABOVE_SIX.md#7-candidates) · [8](ABOVE_SIX.md#8-candidates) · [9](ABOVE_SIX.md#9-candidates) · [10](ABOVE_SIX.md#10-candidates)

## Compare larger fields

Start with **101 voters**. The chart uses a reproducible shuffle within ties. Switch to **left to right** to put earlier ballot columns first on the same scores. Or choose **voters on a line** for a different experiment where the ranking comes from distance before rounding.

<div data-study="large" id="chart">Loading the paired counts. The comparison table below also works without JavaScript.</div>

## How much does the order matter?

Keep the 101 voters’ scores fixed within each trial. Recount RCV-IRV twice. The last column counts how often its winner changes when both orders lead to a decision. STAR sees identical marks. Each size starts with 10,000 synthetic elections.

| Candidates | STAR vs RCV-IRV · seeded | STAR vs RCV-IRV · left to right | RCV-IRV winner changed |
|---|---:|---:|---:|
| [7](#7-candidates) | 1,566 / 3,960 | 4,472 / 5,509 | 1,784 / 2,174 |
| [8](#8-candidates) | 1,177 / 2,662 | 3,373 / 4,061 | 940 / 1,129 |
| [9](#9-candidates) | 810 / 1,747 | 2,433 / 2,879 | 419 / 479 |
| [10](#10-candidates) | 454 / 1,026 | 1,475 / 1,727 | 159 / 193 |

The first two columns have different denominators. The last column isolates the ordering change and includes trials where STAR was unresolved. With ten candidates, only 193 of 10,000 trials yielded two RCV-IRV decisions. Never apply the 159 changes to all 10,000 trials.

The four small examples below each have five voters. Their rankings are complete, so no ballot exhausts. [See exactly how the orders work](TIED_SCORES.md) or [compare 3–10 candidates in one chart](CANDIDATE_COUNT.md?candidates=7&voters=101&model=seeded-stars#chart).

## 7 candidates

**A tie for the lead in stars.** E and F have 17 stars each. Both advance and F wins 3–2. Ordering equal scores left to right gives C three first choices and the RCV-IRV win. With the seeded order the RCV-IRV count stops at a tie. Comparing F and C on the original scores gives two voters for each and one equal.

[![F beats E 3–2. C has three first choices under left-to-right ordering.](docs/comparisons/left-to-right-7-5-9.svg)](STAR_IRV.md?candidates=7&voters=5&model=left-to-right&trial=9#replay)

[Play the count](STAR_IRV.md?candidates=7&voters=5&model=left-to-right&trial=9#replay) · [BetterVoting · BV2327](https://bettervoting.com/89ycdc/results) · [Full tabulation](docs/cases_tabulated/bv2327_89ycdc_tabulated.txt) · [Simulation report](docs/comparisons/left-to-right-7-5-9_tabulated.txt)

Trial 9 · 5 voters · left to right · seed 42

**Compare at the same field size.** [Find a 101-voter example on a line](STAR_IRV.md?candidates=7&voters=101&model=spatial#replay) · [See disagreement rates](CANDIDATE_COUNT.md?candidates=7&voters=101&model=spatial#chart) · [Check the winner tests](BEST.md?candidates=7&voters=101&model=spatial#benchmark)

## 8 candidates

**Two different first-choice majorities.** B has 20 stars and beats F 3–1 with one equal score in the runoff. Seeded order gives H three first choices. Left to right gives B four. Compare races 2 and 3. Three voters give B and H equal scores. The other two prefer B.

[![STAR elects B. With the seeded order H has three first choices. With left-to-right order B has four.](docs/comparisons/seeded-stars-8-5-1372.svg)](STAR_IRV.md?candidates=8&voters=5&model=seeded-stars&trial=1372#replay)

[Play the count](STAR_IRV.md?candidates=8&voters=5&model=seeded-stars&trial=1372#replay) · [BetterVoting · BV2335](https://bettervoting.com/chx6wp/results) · [Full tabulation](docs/cases_tabulated/bv2335_chx6wp_tabulated.txt) · [Simulation report](docs/comparisons/seeded-stars-8-5-1372_tabulated.txt)

Trial 1,372 · 5 voters · seeded order · seed 42

**Compare at the same field size.** [Find a 101-voter example on a line](STAR_IRV.md?candidates=8&voters=101&model=spatial#replay) · [See disagreement rates](CANDIDATE_COUNT.md?candidates=8&voters=101&model=spatial#chart) · [Check the winner tests](BEST.md?candidates=8&voters=101&model=spatial#benchmark)

## 9 candidates

**Equal support matters twice.** A and F have 17 stars each. Two voters prefer F, one prefers A and two give them equal scores. F wins the STAR runoff. Left to right gives A three first choices. Seeded order gives F three. Both rankings agree with every strict preference on the original ballots.

[![F wins the runoff 2–1 with two equal scores. RCV-IRV elects A or F depending on tie order.](docs/comparisons/left-to-right-9-5-1695.svg)](STAR_IRV.md?candidates=9&voters=5&model=left-to-right&trial=1695#replay)

[Play the count](STAR_IRV.md?candidates=9&voters=5&model=left-to-right&trial=1695#replay) · [BetterVoting · BV2336](https://bettervoting.com/f9gtmw/results) · [Full tabulation](docs/cases_tabulated/bv2336_f9gtmw_tabulated.txt) · [Simulation report](docs/comparisons/left-to-right-9-5-1695_tabulated.txt)

Trial 1,695 · 5 voters · left to right · seed 42

**Compare at the same field size.** [Find a 101-voter example on a line](STAR_IRV.md?candidates=9&voters=101&model=spatial#replay) · [See disagreement rates](CANDIDATE_COUNT.md?candidates=9&voters=101&model=spatial#chart) · [Check the winner tests](BEST.md?candidates=9&voters=101&model=spatial#benchmark)

## 10 candidates

**The winners tie head-to-head.** H has 19 stars and beats G 3–2. A earns 16 stars and wins RCV-IRV with three first choices under left-to-right ordering. H and A tie 2–2 with one equal score. Under seeded ordering, a tie for elimination stops the count. The 45 pairs in the full report show why no one wins every matchup.

[![Ten candidates. STAR elects H, left-to-right rankings elect A, and H and A tie in a separate comparison.](docs/comparisons/left-to-right-10-5-37.svg)](STAR_IRV.md?candidates=10&voters=5&model=left-to-right&trial=37#replay)

[Play the count](STAR_IRV.md?candidates=10&voters=5&model=left-to-right&trial=37#replay) · [BetterVoting · BV2328](https://bettervoting.com/t3md6d/results) · [Full tabulation](docs/cases_tabulated/bv2328_t3md6d_tabulated.txt) · [Simulation report](docs/comparisons/left-to-right-10-5-37_tabulated.txt)

Trial 37 · 5 voters · left to right · seed 42

**Compare at the same field size.** [Find a 101-voter example on a line](STAR_IRV.md?candidates=10&voters=101&model=spatial#replay) · [See disagreement rates](CANDIDATE_COUNT.md?candidates=10&voters=101&model=spatial#chart) · [Check the winner tests](BEST.md?candidates=10&voters=101&model=spatial#benchmark)

[Why six is special](SIX_CANDIDATES.md) · [Read a 26-candidate report](REPORTING.md#large-fields) · [Methods and assumptions](BEST.md#are-we-comparing-the-same-preferences)
