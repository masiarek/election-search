# Six candidates, six scores

Give six candidates different whole-star scores from 0 to 5 and every ballot adds up to **15 stars**. Each voter uses every score exactly once. Under this one assumption, a strict ranking tells us how to reconstruct the scores.

Choose a field size · [3](FIELD_EXAMPLES.md#3-candidates) · [4](FIELD_EXAMPLES.md#4-candidates) · [5](FIELD_EXAMPLES.md#5-candidates) · [6](SIX_CANDIDATES.md#6-candidates) · [7](ABOVE_SIX.md#7-candidates) · [8](ABOVE_SIX.md#8-candidates) · [9](ABOVE_SIX.md#9-candidates) · [10](ABOVE_SIX.md#10-candidates)

## 6 candidates

[STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) normally allows equal scores. The examples below deliberately exclude them. [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) gets the exact order from the same ballots. No extra rule decides which candidate comes first within a tie.

| Position | First | Second | Third | Fourth | Fifth | Sixth |
|---|---:|---:|---:|---:|---:|---:|
| Stars in this model | 5 | 4 | 3 | 2 | 1 | 0 |

**What did we assume?** A voter who sees a huge gap between first and second has no way to show it here. All gaps between neighbors are one star. With five candidates there are six ways to leave one score unused for a given order. With six candidates there is only one assignment. [At seven, at least two scores must be equal](ABOVE_SIX.md).

**These stars are Borda points.** The [Borda count](https://en.wikipedia.org/wiki/Borda_count) gives five points for first of six, four for second, and so on down to zero. So with six candidates and distinct stars, STAR is a Borda count followed by a runoff between the top two. The ballots say nothing more than a ranking would. Keep that in mind when you compare six candidates with three, where voters still choose how far apart to put their scores.

## A majority misses the runoff

**BV2332 · Five voters.** D gets three first choices, so RCV-IRV elects D immediately. Those voters give D 15 stars between them. The remaining two give D just one star in total. B earns 18, E earns 17 and D earns 16. STAR sends B and E to the runoff. B wins 3–2.

D would beat B and every other rival head-to-head. If your rule is that a first-choice majority should win, this is a strong case for D. B has the higher total score.

[![D has a majority of first choices. B and E advance on total stars and B wins the runoff.](docs/comparisons/strict-stars-6-5-2202.svg)](STAR_IRV.md?candidates=6&voters=5&trial=2202#replay)

[Play the count](STAR_IRV.md?candidates=6&voters=5&trial=2202#replay) · [BetterVoting · BV2332](https://bettervoting.com/g6hjr9/results) · [Full tabulation](docs/cases_tabulated/bv2332_g6hjr9_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-6-5-2202_tabulated.txt)

Trial 2,202 · 5 voters · distinct scores · seed 42

## One first choice and five head-to-head wins

**BV2333 · Seventeen voters.** Only one voter puts B first. RCV-IRV eliminates B immediately. Four transfers later, F beats A 9–8. B leads in total stars, 49 to F’s 48. STAR elects B over F 9–8.

Who would win each direct vote? B beats A 9–8, C 10–7, D 11–6, E 10–7 and F 9–8. Here both the score and head-to-head tests favor B.

[![B leads by one star and wins the runoff by one vote. F wins the fifth RCV-IRV round after B leaves first.](docs/comparisons/strict-stars-6-17-1517.svg)](STAR_IRV.md?candidates=6&voters=17&trial=1517#replay)

[Play the count](STAR_IRV.md?candidates=6&voters=17&trial=1517#replay) · [BetterVoting · BV2333](https://bettervoting.com/9pbccx/results) · [Full tabulation](docs/cases_tabulated/bv2333_9pbccx_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-6-17-1517_tabulated.txt)

Trial 1,517 · 17 voters · distinct scores · seed 42

**Compare at the same field size.** [Find a 101-voter example on a line](STAR_IRV.md?candidates=6&voters=101&model=spatial#replay) · [See disagreement rates](CANDIDATE_COUNT.md?candidates=6&voters=101&model=spatial#chart) · [Check the winner tests](BEST.md?candidates=6&voters=101&model=spatial#benchmark)

## How often did they disagree?

These are separate runs with six candidates, distinct stars, seed 42 and 10,000 trials each. The last column excludes unresolved counts.

| Voters | Both decided | Different winners | Share of decisions |
|---:|---:|---:|---:|
| [3](CANDIDATE_COUNT.md?candidates=6&voters=3&model=strict-stars#chart) | 4,431 | 12 | 0.27% |
| [5](CANDIDATE_COUNT.md?candidates=6&voters=5&model=strict-stars#chart) | 2,108 | 8 | 0.38% |
| [7](CANDIDATE_COUNT.md?candidates=6&voters=7&model=strict-stars#chart) | 1,030 | 2 | 0.19% |
| [9](CANDIDATE_COUNT.md?candidates=6&voters=9&model=strict-stars#chart) | 503 | 0 | 0.00% |
| [11](CANDIDATE_COUNT.md?candidates=6&voters=11&model=strict-stars#chart) | 774 | 200 | 25.84% |
| [17](CANDIDATE_COUNT.md?candidates=6&voters=17&model=strict-stars#chart) | 1,698 | 442 | 26.03% |
| [101](CANDIDATE_COUNT.md?candidates=6&voters=101&model=strict-stars#chart) | 5,415 | 1,345 | 24.84% |

With five voters, candidates frequently tie for last. In nine-voter trials the rules agreed in all 503 paired decisions, with 9,497 trials excluded. That gives little information about what would happen with a different tiebreak policy. With 17 voters we found 442 disagreements and 1,698 paired decisions.

[Find another six-candidate election](STAR_IRV.md?candidates=6&voters=17&model=strict-stars#finder) · [Allow equal stars with six](CANDIDATE_COUNT.md?candidates=6&voters=17&model=seeded-stars#chart) · [Go beyond six](ABOVE_SIX.md)
