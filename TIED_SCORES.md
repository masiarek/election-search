# Equal stars and the order of candidates

**Seven candidates have to share six scores.** A [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) ballot lets you give each person 0, 1, 2, 3, 4 or 5 stars. At seven candidates, every ballot must have at least one equal score. The [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) count in Election Search needs a single order for all the candidates. Part of that order is now an assumption.

[Try the two methods](STAR_IRV.md#finder) · [What scores tell us](SCORES.md) · [Read a round report](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV_IRV_reporting.html)

## Left to right

[Follow six distinct scores](SIX_CANDIDATES.md) · [Compare 7–10 candidates under both ordering rules](ABOVE_SIX.md#chart)

Keep the original ballot columns fixed. Read all the fives from left to right, then all the fours, and continue down to zero. Every candidate appears once. The fourth ballot in the seven-candidate example shows two separate ties.

| Candidate | A | B | C | D | E | F | G |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Stars | 2 | 4 | 5 | 5 | 4 | 5 | 1 |
| Position assigned | 6 | 4 | 1 | 2 | 5 | 3 | 7 |

The voter gave **C = D = F**, then **B = E**, then A, then G. Left to right produces **C > D > F > B > E > A > G**. C gets the first choice. F still outranks B because five stars outrank four. Ranking zeroes last in column order also adds information. A blank rank on a real ballot is a different issue.

**The STAR count keeps all three fives.** In an F versus C runoff this ballot would give neither candidate a vote. That is [equal support](https://www.starvoting.org/star). In the assumed ranking, C beats F. The rule changes only the rankings used for comparison. It never settles a tie in total stars, an actual runoff or a tie for last place.

**Seven candidates.** F and E have 17 stars each and both reach the runoff. F wins 3–2. C has three first choices under the left-to-right rule, only one of them outright. Comparing F and C on the scores gives two votes each plus one equal. Assigning that last vote to C turns a tie into a 3–2 lead. The original scores alone leave the choice between these two winners open.

[![Play both counts. F beats E 3–2 in STAR. C wins three first choices in RCV-IRV.](docs/comparisons/left-to-right-7-5-9.svg)](STAR_IRV.md?candidates=7&voters=5&model=left-to-right&trial=9#replay)

[Trial 9](STAR_IRV.md?candidates=7&voters=5&model=left-to-right&trial=9#finder) · [BetterVoting · BV2327](https://bettervoting.com/89ycdc/results) · [Full tabulation](docs/cases_tabulated/bv2327_89ycdc_tabulated.txt) · [Simulation report](docs/comparisons/left-to-right-7-5-9_tabulated.txt)

## How much can the assumption change?

**Three candidates.** Two voters score C above A. Three give C and A equal top scores. Nobody scores A higher. STAR elects C by 2–0 with three equal-support ballots. Left to right puts A first on all three ties and RCV-IRV elects A immediately. Each tie has two possible orders, giving 2 × 2 × 2 = 8 ways to rank these ballots. **Only one elects A.** The other seven elect C. Here C has the stronger evidence from the voters’ marks.

[![Play both counts. C beats A by 2–0 with three equal. A has three first choices in RCV-IRV.](docs/comparisons/left-to-right-3-5-6.svg)](STAR_IRV.md?candidates=3&voters=5&model=left-to-right&trial=6#replay)

[Trial 6](STAR_IRV.md?candidates=3&voters=5&model=left-to-right&trial=6#finder) · [BetterVoting · BV2326](https://bettervoting.com/vtbtpv/results) · [Full tabulation](docs/cases_tabulated/bv2326_vtbtpv_tabulated.txt) · [Simulation report](docs/comparisons/left-to-right-3-5-6_tabulated.txt)

**Ten candidates.** A gets three first choices, all from ties. H has 19 stars and wins the STAR runoff against G, 3–2. H has the stronger score total. The two winners tie 2–2 with one equal on their original scores. A’s majority depends on column order. The seeded order leaves a tie for last place, so the simulator stops.

[![Play both counts. H beats G 3–2 in STAR. A has three first choices in RCV-IRV.](docs/comparisons/left-to-right-10-5-37.svg)](STAR_IRV.md?candidates=10&voters=5&model=left-to-right&trial=37#replay)

[Trial 37](STAR_IRV.md?candidates=10&voters=5&model=left-to-right&trial=37#finder) · [BetterVoting · BV2328](https://bettervoting.com/t3md6d/results) · [Full tabulation](docs/cases_tabulated/bv2328_t3md6d_tabulated.txt) · [Simulation report](docs/comparisons/left-to-right-10-5-37_tabulated.txt)

## Choose a rule for a simulation

- **Distinct stars** draws without replacement within a ballot. With three to six candidates this is the finder’s starting setting. All comparisons follow directly from the scores.
- **Ties · left to right** allows repeated scores. It is the automatic replacement for distinct stars above six candidates. Anyone can reproduce it by hand. Earlier columns have a systematic advantage when scores tie.
- **Ties · seeded order** uses the same score draws as left to right. After generating the scores, Rust shuffles the candidate order separately for each voter and preserves that order within each score group. The seed, trial, voter count and candidate count reproduce the result. This avoids always favoring the first column. It still adds preferences the voter never supplied.
- **Leave ties alone** in the [general simulator](SIMULATE.md) by using ordinary independent scores without rankings. Ambiguous ballots then prevent a strict instant-runoff comparison. In a [spatial model](SPATIAL.md) the simulation already knows the distances before rounding to whole stars.

For a shared example with tied scores, the finder also tries the other ordering rule **on those same ballots**. When at most 4,096 combinations fit the scores, it checks every combination and reports how often each candidate wins or the count stops. Above that limit it shows the two rules only. The counts describe possibilities. They give no estimate of how voters would resolve their ties.

**Next example** looks only for disagreements. Changing the menu starts a fresh search and can change the ballots. Use the comparison printed under the winners to check the effect on a particular trial.

[Compare large fields, including 26 candidates](REPORTING.md#large-fields) · [Find another disagreement](STAR_IRV.md#finder)
