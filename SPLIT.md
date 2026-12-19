# When does splitting the vote change the winner?

**A wins 60–40 against C.** Now B enters. Of A’s 60 supporters, 25 prefer B. In [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html), each voter picks one candidate. A gets 35 votes, B gets 25 and **C wins with the same 40 votes as before**.

Use the slider to compare Plurality with [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) and [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) on the [same simulated ballots](#what-do-the-other-methods-see).

<!-- split -->

**Vote splitting** describes the 60 votes dividing between A and B. A **spoiler** is a losing candidate whose presence changes the winner. Here B loses, but removing B restores A’s win. If B gets 45 votes and wins, that is a different event.

## Where the winner changes

Let B take any number of the 60 first choices. Everyone in that group still prefers either A or B to C. The other 40 voters keep C first.

| First choices for B | Plurality result | What happened? |
| ---: | --- | --- |
| 0–19 | A wins | A still has more than 40. |
| 20 | A and C tie | Each has 40. |
| **21–39** | **C wins** | Both A and B have fewer than 40. B is a spoiler. |
| 40 | B and C tie | Each has 40. |
| 41–60 | B wins | The newcomer is the winner. |

**Does a vote become half as powerful?** Each ballot still adds one vote. Even a 60-voter group can divide 59–1 or 30–30. C loses in the first case and wins in the second. A candidate’s share of a group’s votes and a voter’s chance of changing the result are different quantities.

More entrants can split both sides. Suppose one group divides 15, 12, 7, 5 and 21, while the other divides 9 and 31. The largest total is 31. The two groups still add to 60 and 40. Compare seven apples and a banana across seven races.

[BetterVoting · BV2293](https://bettervoting.com/vq78wk/results) · [Full tabulation](docs/cases_tabulated/bv2293_vq78wk_tabulated.txt)

## What do the other methods see?

First choices alone cannot tell us how the other methods count. For this experiment, we supply the following **invented scores**. B’s entry leaves every voter’s scores for A and C unchanged. A higher score means a higher ranking. Approval counts 3 or more stars.

| Voters at the 35–25–40 split | A | B | C | Order |
| ---: | ---: | ---: | ---: | --- |
| 35 | 5 | 2 | 0 | A > B > C |
| 25 | 4 | 5 | 0 | B > A > C |
| 40 | 1 | 0 | 5 | C > A > B |

Before B joins, all five methods elect A. After B joins, **Plurality alone elects C** at this split.

| Method | Why it elects A here |
| --- | --- |
| [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) | A has 315 stars, C 200 and B 195. A beats C 60–40 in the runoff. |
| [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) | Instant runoff eliminates B. All 25 ballots transfer to A. |
| [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) | A beats C 60–40 and B 75–25. |
| [Approval at 3+](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) | A has 60 approvals, B 25 and C 40. All B supporters also approve A. |

[Read the STAR count](docs/counts/split-25.txt) · [See the difference between scores and rankings](SCORES.md)

## How often did B spoil the election?

Give each of the 60 voters an independent chance of choosing B over A. Keep the 40 C voters fixed. A 50% chance gives B **30 votes on average**. Some trials give B more and some fewer. Change the chance to see how the results depend on that assumption.

<!-- split-rates -->

At 50%, C won **9,873 of 10,000** Plurality contests. A won 34, B won 22, and 71 tied for the lead. All 10,000 attempts are in the denominator. A tied result stays unresolved. In RCV-IRV, a 30–30 tie for last leaves the exact winner unresolved even though either elimination would defeat C.

The other four methods give C **zero** wins across the 61 possible splits with these scores. The common preference for A and B over C matters. This experiment measures one particular way that adding a candidate can change an election. It cannot establish a general spoiler rate for any method.

## Can a spoiler still occur in RCV-IRV?

Yes. Change the assumptions. Consider 35 voters who rank Right > Center > Left, 33 who rank Left > Center > Right, 22 who rank Center > Left > Right, and 10 who rank Center > Right > Left.

Center has 32 first choices and drops out. Left wins 55–45. Remove Right, keeping everyone’s other preferences fixed, and Center beats Left 67–33. Right lost but changed the winner. Center also beats Right 65–35. This is [center squeeze](https://electowiki.org/wiki/Center_squeeze). [STAR can also fail a candidate-removal test](CRITERIA.md#can-removing-one-loser-change-the-winner).

## Reproduce the simulation

Rust counts every possible split once, with and without B. Each trial uses 60 uniform integers from 0 through 99. A voter prefers B when their draw is below the selected percentage. We reuse the same draws at all seven settings, with SplitMix64 and seed 42. The study uses 10,000 sets of draws. Each lookup returns the result for the exact number who preferred B.

For Plurality, the exact probability is the chance that a binomial count with 60 independent draws lands between **21 and 39 inclusive**. Adding those 19 probabilities checks the simulation. Compare the exact result of 98.65% at a 50% chance with 5.41% at a 25% chance. Neither number estimates how often real elections split this way.

```sh
cargo run --release --locked --example splitting > reference/splitting.json
python3 -B tools/check_splitting.py
```

[Study code](src/study/splitting.rs) · [Results for all 61 splits and seven simulations](reference/splitting.json) · [Independent check](tools/check_splitting.py) · [Other models](PILOT.md#methodology)
