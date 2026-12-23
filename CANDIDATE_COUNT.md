# Do more candidates mean more disagreement?

[STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) and [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) chose different winners **6.68%** of the time with three candidates and **26.03%** with six, among elections both methods decided. That’s one simulation with 17 voters and distinct stars. With other voter counts the rate can seem to fall. [Settle every tie](#what-if-every-tie-is-settled) and it rises each time.

## Change the number of candidates

[Illustrated examples for 3–5 candidates](FIELD_EXAMPLES.md) · [Why six is special](SIX_CANDIDATES.md) · **[Explore 7–10 candidates](ABOVE_SIX.md?candidates=7&voters=101&model=seeded-stars#chart)**

Select a row to inspect a field size. The orange bar measures disagreement. The green bar shows how many trials could answer the question. The 0–5 scale has six scores. If you start with distinct stars and choose seven or more candidates, the chart switches to **Equal stars · seeded order**. You can also choose **Voters on a line**.

<div data-study id="chart">Loading the saved counts. The table below also works without JavaScript.</div>

## Why two percentages matter

With 17 voters and distinct stars, the disagreement rate rose as the field grew, even as the number of usable trials fell. Each row starts with 10,000 synthetic elections. Select a candidate count for an illustrated example.

| Candidates | Both decided | Different winners | Disagreement | Unresolved by either or both |
|---:|---:|---:|---:|---:|
| [3](FIELD_EXAMPLES.md#3-candidates) | 8,881 | 593 | 6.68% | 1,119 |
| [4](FIELD_EXAMPLES.md#4-candidates) | 6,428 | 805 | 12.52% | 3,572 |
| [5](FIELD_EXAMPLES.md#5-candidates) | 3,790 | 755 | 19.92% | 6,210 |
| [6](SIX_CANDIDATES.md#6-candidates) | 1,698 | 442 | 26.03% | 8,302 |

**[Continue to 7–10 candidates with 17 voters](ABOVE_SIX.md?candidates=7&voters=17&model=seeded-stars#chart)**. The larger fields allow equal stars. To compare every size under one rule, [allow equal stars for all eight sizes](CANDIDATE_COUNT.md?candidates=7&voters=17&model=seeded-stars#chart).

**Which field finds the next example fastest?** Four candidates gave 805 examples in 10,000 attempts. Six gave only 442. The finder must skip unresolved trials. A higher percentage among decided elections can still mean more waiting. [Find an example with four candidates](STAR_IRV.md?candidates=4&voters=17#finder).

**Try five voters.** With distinct scores the number of disagreements drops from 668 in 10,000 trials at four candidates to seven at five. Several candidates can tie for last with no first choices. Our RCV-IRV counter stops if the next elimination is tied, even when another rule might remove everyone tied at zero. That leaves an unusually selective set of decisions. [Settle the ties](#what-if-every-tie-is-settled) and the drop disappears. [See the five-voter results](CANDIDATE_COUNT.md?candidates=5&voters=5&model=strict-stars#chart).

## What changes after six?

A voter has six whole-star choices from 0 to 5. At six candidates, requiring distinct scores forces every voter to use the full scale. At seven, every ballot must repeat at least one score. The tie may be far below first place. A comparison that switches ballot models at seven changes two things at once.

To compare all eight field sizes, keep one model throughout. Try [101 voters with seeded ordering](CANDIDATE_COUNT.md?candidates=7&voters=101&model=seeded-stars#chart) and [the same scores ordered left to right](CANDIDATE_COUNT.md?candidates=7&voters=101&model=left-to-right#chart). Or use [distance on a line](CANDIDATE_COUNT.md?candidates=7&voters=101&model=spatial#chart), where the ranking comes from distance before rounding to stars.

## What if every tie is settled?

**Then larger fields disagree more at every voter count we tried.** The study above skips an election when a tie stops either count. Here we settle those ties by drawing lots and keep all 10,000 elections. The voters and scores are the same.

### The dip at five voters disappears

Distinct stars. Each cell shows the rate above, then the rate with every tie settled.

| Voters | 3 candidates | 4 candidates | 5 candidates | 6 candidates |
|---:|---:|---:|---:|---:|
| 5 | 6.0% → 6.1% | 8.8% → 13.4% | 0.3% → 20.3% | 0.4% → 24.6% |
| 9 | 5.0% → 8.5% | 8.9% → 15.0% | 10.8% → 22.7% | 0.0% → 26.8% |
| 17 | 6.7% → 7.9% | 12.5% → 15.0% | 19.9% → 21.8% | 26.0% → 25.9% |
| 101 | 8.2% → 9.0% | 14.8% → 16.3% | 19.4% → 21.1% | 24.8% → 26.2% |

**The drop came from the elections we left out.** With five voters and six candidates, 7,892 of 10,000 trials had no result from one method or both. The rest were a small and unusual group. With every tie settled, the rate rose at all 119 steps from one field size to the next, across seven voter counts and three ballot models.

Drawing lots is an assumption too. Each trial draws one order of the candidates and uses it for both methods. A different tie rule could move these rates.

### How should equal stars count?

A voter gives A and B five stars each. [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) wants one first choice. We tried three answers with 101 voters. STAR sees the same stars each time.

- **Drawn order.** Pick one of the two at random for each voter. This is the [seeded order](TIED_SCORES.md) used elsewhere on this site.
- **A vote for each.** A and B both get a full vote, as they would on an [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) ballot. [Delemazure and Peters](https://arxiv.org/abs/2404.11407) call this Approval-IRV and show it keeps key properties of instant runoff.
- **A shared vote.** A and B get half a vote each. The same paper calls this Split-IRV.

| Candidates | Drawn order | A vote for each | A shared vote |
|---:|---:|---:|---:|
| 3 | 22.5% | 8.9% | 9.5% |
| 4 | 29.5% | 14.4% | 15.7% |
| 5 | 34.3% | 18.3% | 20.2% |
| 6 | 37.9% | 21.2% | 23.1% |
| 7 | 42.2% | 24.3% | 26.5% |
| 8 | 44.3% | 26.6% | 28.9% |
| 9 | 46.4% | 28.4% | 31.3% |
| 10 | 48.2% | 30.4% | 33.4% |

**With three candidates, more than half of the disagreement goes away** when a tied ballot counts for both names. The drawn order had added preferences those voters never gave. With ten candidates more than a third goes away. Every column still rises with the size of the field.

These voters score each candidate at random, so equal scores are common and races are close. Other voters will give other rates. [Download the counts](reference/tie_rules.json) · [Read the Rust calculation](examples/tie_rules.rs)

## How the study works

For comparison, [Wolk, Quinn and Ogren (2023)](https://link.springer.com/article/10.1007/s10602-022-09389-3#Sec8) ask how much satisfaction the winning candidate delivers in a model of voters’ preferences. Here we ask whether two methods name the same winner. Two winners can be equally popular, and two methods can agree on a winner who scores poorly by another measure.

Each setting runs trials 1 through 10,000 with seed 42. There are seven electorate sizes and 28 combinations of field size and ballot model per electorate, or 196 settings. Each trial gives the same voters to both methods. Different field sizes sample new elections. We do not insert one candidate into a fixed race. The two ordering rules share exactly the same scores for each trial.

We divide different winners by elections with **two decided results**. The 95% Wilson intervals describe sampling variation within that model. They cannot correct for the cases that drop out or predict actual elections. For election rules, assumptions and ties, read [how we compare winners](BEST.md#are-we-comparing-the-same-preferences).

[Run the default simulation](SIMULATE.md?event=different&a=0&b=1&model=strict-stars&candidates=3&voters=17&trials=10000&seed=42&plain=0#simulator) · [Download all counts](reference/benchmarks.json) · [Read the Rust calculation](examples/benchmarks.rs) · [Presentation guide](WALKTHROUGH.md)
