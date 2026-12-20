# Do more candidates mean more disagreement?

[STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) and [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) chose different winners **6.68%** of the time with three candidates and **26.03%** with six, among elections both methods decided. That’s one simulation with 17 voters and distinct stars. Change the voter count and the pattern can reverse.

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

**Try five voters.** With distinct scores the number of disagreements drops from 668 in 10,000 trials at four candidates to seven at five. Several candidates can tie for last with no first choices. Our RCV-IRV counter stops if the next elimination is tied, even when another rule might remove everyone tied at zero. That leaves an unusually selective set of decisions. [See the five-voter results](CANDIDATE_COUNT.md?candidates=5&voters=5&model=strict-stars#chart).

## What changes after six?

A voter has six whole-star choices from 0 to 5. At six candidates, requiring distinct scores forces every voter to use the full scale. At seven, every ballot must repeat at least one score. The tie may be far below first place. A comparison that switches ballot models at seven changes two things at once.

To compare all eight field sizes, keep one model throughout. Try [101 voters with seeded ordering](CANDIDATE_COUNT.md?candidates=7&voters=101&model=seeded-stars#chart) and [the same scores ordered left to right](CANDIDATE_COUNT.md?candidates=7&voters=101&model=left-to-right#chart). Or use [distance on a line](CANDIDATE_COUNT.md?candidates=7&voters=101&model=spatial#chart), where the ranking comes from distance before rounding to stars.

## How the study works

For comparison, [Wolk, Quinn and Ogren (2023)](https://link.springer.com/article/10.1007/s10602-022-09389-3#Sec8) ask how much satisfaction the winning candidate delivers in a model of voters’ preferences. Here we ask whether two methods name the same winner. Two winners can be equally popular, and two methods can agree on a winner who scores poorly by another measure.

Each setting runs trials 1 through 10,000 with seed 42. There are seven electorate sizes and 28 combinations of field size and ballot model per electorate, or 196 settings. Each trial gives the same voters to both methods. Different field sizes sample new elections. We do not insert one candidate into a fixed race. The two ordering rules share exactly the same scores for each trial.

We divide different winners by elections with **two decided results**. The 95% Wilson intervals describe sampling variation within that model. They cannot correct for the cases that drop out or predict actual elections. For election rules, assumptions and ties, read [how we compare winners](BEST.md#are-we-comparing-the-same-preferences).

[Run the default simulation](SIMULATE.md?event=different&a=0&b=1&model=strict-stars&candidates=3&voters=17&trials=10000&seed=42&plain=0#simulator) · [Download all counts](reference/benchmarks.json) · [Read the Rust calculation](examples/benchmarks.rs) · [Presentation guide](WALKTHROUGH.md)
