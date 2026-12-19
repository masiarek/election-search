# When do the five methods disagree?

Explore **[30,000 synthetic elections](#methodology)** counted in Rust. Choose a candidate count and two methods to see how often they picked different winners. Open a trial for its score ballots, rankings and counts. The first comparison uses [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), or instant runoff, and [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html). You can also compare [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) and [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html).

<!-- pilot -->

[Run a different experiment](SPLIT.md) with a 60–40 majority and a new candidate.

## Methodology

A **synthetic election** is a contest with computer-generated ballots. All 17 ballots in one contest form its **preference profile**. We generated 10,000 profiles each for three, four and five candidates. That gives **30,000 elections** and 510,000 simulated ballots. Counting each profile five ways lets us compare the methods while keeping the voters fixed.

### What distribution did we use?

Imagine six cards marked 0 through 5 stars. Each voter shuffles a fresh set and deals one card to each candidate. This is **uniform sampling without replacement** within a ballot. If A gets 5 stars, B has five possible scores left. The next voter starts with all six cards again.

With three candidates there are 6 × 5 × 4 = **120 equally likely score ballots**. Sort each ballot from highest to lowest and each of the six rankings has a 1 in 6 chance. Researchers call this independent, uniform ranking model [impartial culture](https://comsoc-community.github.io/prefsampling/reference/ordinal/impartial.html). Each voter draws independently. Grouped profiles have different probabilities because many more sequences of voters can produce a close split than a unanimous vote for A.

Here’s what we observed. Compare one 17-voter election with all 10,000 three-candidate elections. A > B > C means the voter likes A best and C least.

| Ranking | Trial 3-03189 | All 170,000 ballots | Share |
| --- | ---: | ---: | ---: |
| A > B > C | 3 | 28,299 | 16.65% |
| A > C > B | 1 | 28,446 | 16.73% |
| B > A > C | 5 | 28,260 | 16.62% |
| B > C > A | 1 | 28,251 | 16.62% |
| C > A > B | 5 | 28,257 | 16.62% |
| C > B > A | 2 | 28,487 | 16.76% |

**What can this tell us?** It measures how often the rules disagree under these assumptions. The model has no parties, ideological clusters, strategic voting or real voter records. Other [models of voter preferences](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html) can give different rates.

[Back to the comparison](#when-do-the-five-methods-disagree) · [Check the denominator](#why-the-denominator-matters) · [Repeat the study](#check-a-run)

## How the simulated voters vote

The first voter in trial 3-03189 gave **A 3 stars, B 1 star and C 5 stars**. Here is how that one ballot enters each count.

| Method | What the count uses | This voter |
| --- | --- | --- |
| STAR Voting | All the scores | A 3, B 1, C 5 |
| RCV-IRV and Ranked Robin | Candidates in descending score order | C > A > B |
| Approval | Every candidate with at least 3 stars | A and C |
| Plurality | The highest score | C |

The three-star cutoff is a modeling choice. [Changing it can change the winner](STUDIES.md#four-outcomes). Distinct scores give every voter a complete ranking, so no ballots exhaust. With 17 voters every head-to-head vote has a winner. Our [separate tie study](STUDIES.md#ties) allows equal scores.

## One profile, three winners

We chose **trial 3-03189** because five methods pick three different winners without a tiebreak. It counts once in the study, just like every other trial.

<!-- trial-profile -->

| Method | Winner | How to check |
| --- | --- | --- |
| Plurality | **C** | C gets 7 first choices, B gets 6 and A gets 4. |
| RCV-IRV | **B** | A drops out. Three ballots transfer to B and one to C. B wins 9–8. |
| Ranked Robin | **A** | A beats B 9–8 and C 9–8 in separate matchups. |
| STAR Voting | **A** | C leads with 53 stars, A has 51 and B has 47. A beats C 9–8 in the runoff. |
| Approval | **A** | At 3 stars or more, A has 12 approvals. B and C each have 10. |

[BetterVoting · BV2310](https://bettervoting.com/cxbty4/results) · [Full tabulation](docs/cases_tabulated/bv2310_cxbty4_tabulated.txt)

[Download the 17 score ballots](reference/trial-3-03189.json) · [Try the count in Rust](#check-a-run)

## Trial 3-03885

[BetterVoting · BV2309](https://bettervoting.com/wbg9jm/results) · [Full tabulation](docs/cases_tabulated/bv2309_wbg9jm_tabulated.txt)

**Correction to the BetterVoting title.** The title gives Election Search’s Ranked Robin winner, A. The BetterVoting results show **C**. Both counts give all three candidates one win apiece. Election Search adds the victory and defeat margins. [BetterVoting uses a draw for this three-way tie](https://github.com/Equal-Vote/bettervoting/blob/176a970b5a046022421edf63b4719520bc780839/packages/backend/src/Tabulators/RankedRobin.ts#L52-L65). Its recorded draw selected C. The other four winners match.

<!-- cycle-profile -->

**How can B win the instant runoff while A wins Ranked Robin?** A starts with 8 first choices, B with 5 and C with 4. RCV-IRV eliminates C. All four of C’s voters prefer B to A, so **B wins 9–8**.

Ranked Robin finds a cycle. A beats C 13–4, C beats B 11–6 and B beats A 9–8. Each candidate wins one matchup. Add the winning and losing margins to break the tie. A scores +9 − 1 = **+8**. B scores +1 − 5 = −4 and C scores +5 − 9 = −4. **A wins the tiebreak.** Selecting “Exclude decision tiebreaks” therefore removes this trial.

[Compare Ranked Robin tiebreak rules](https://masiarek.github.io/star-voting-library/07_Concepts/tabulation_engines/tiebreak_ladders.html#ranked-robin-the-degrees) · [Download these 17 ballots](reference/trial-3-03885.json) · [Return to the comparison](#when-do-the-five-methods-disagree)

## Why the denominator matters

| Candidates | RCV-IRV vs. Ranked Robin | STAR vs. RCV-IRV | RCV-IRV stopped at a tie |
| ---: | ---: | ---: | ---: |
| 3 | 575 / 8,734 · 6.58% | 593 / 8,881 · 6.68% | 1,116 of 10,000 |
| 4 | 816 / 6,510 · 12.53% | 821 / 6,538 · 12.56% | 3,457 of 10,000 |
| 5 | 681 / 3,780 · 18.02% | 712 / 3,799 · 18.74% | 6,196 of 10,000 |

**Why 6.58%?** In 1,266 of the 10,000 three-candidate elections, at least one of RCV-IRV and Ranked Robin stopped at a tie. Both picked a winner in the other 8,734. They picked different winners 575 times. Dividing 575 by 8,734 gives 6.58%.

Each pair uses only elections where both rules found a winner. Selecting **Exclude decision tiebreaks** also removes contests where either rule used a tiebreak to reach its decision. With 17 voters and five candidates, a tied last place is common. A real jurisdiction may apply a different tiebreak. These percentages describe the remaining subset, and the subsets change across columns. The increase across field sizes cannot be attributed to more candidates alone.

For three names, the [exact ranking calculation](RANKED.md) can also be run with 17 voters. Its RCV-IRV versus Ranked Robin rate is **6.69%**, inside the pilot’s **6.08–7.12%** 95% Wilson interval. That comparison works because the generated scores induce uniformly random strict orders.

## How often does the STAR score leader lose?

Here the leader must be unique, both finalists determined, and the runoff decisive. The denominator excludes tied leads and unresolved finalist selections.

| Candidates | Score leader loses | Head-to-head settles selection tie | Five-star count settles it | Still tied |
| ---: | ---: | ---: | ---: | ---: |
| 3 | 1,629 / 9,432 | 534 | 4 | 3 |
| 4 | 1,836 / 9,319 | 806 | 12 | 8 |
| 5 | 1,894 / 9,266 | 961 | 26 | 10 |

For example, 541 of the 10,000 three-candidate contests needed a selection tiebreak. The five-star comparison was reached seven times, settled four and left three unresolved.

## A second question about satisfaction

For this illustration only, suppose each star is also one unit of satisfaction. We compare the same elections where **all five methods** named a winner. The pooled gain is the sum of winner utility above a random choice, divided by the sum of the best possible gains. [Compare two ways of averaging](VSE.md#two-ways-to-average-satisfaction).

| Candidates | Eligible | STAR | RCV-IRV | Ranked Robin | Approval | Plurality |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 5,884 | 94.87% | 93.87% | 95.43% | 94.02% | 91.54% |
| 4 | 3,813 | 95.11% | 92.50% | 95.01% | 93.50% | 87.49% |
| 5 | 2,287 | 94.82% | 90.23% | 94.74% | 92.52% | 82.05% |

This benchmark gives STAR direct access to the assumed utilities. Other methods see only part of that information. These are descriptive values on a selected sample. Small gaps cannot establish superiority. A more informative study would generate underlying preferences independently of the marks, vary strategy and report paired uncertainty.

## Check a run

The [Rust generator](src/study.rs) uses the `strict-stars` model and SplitMix64 version 1. A seed is the starting number that lets you reproduce the same draws. The [pilot settings](examples/pilot.rs) use seeds 42, 10042 and 20042 for three, four and five candidates respectively. Trial numbers start at 1.

Run these commands from the [Election Search repository](https://github.com/masiarek/election-search). The first two replay the same election from the seed and from the saved ballots. The last command regenerates all three groups and checks the results.

```sh
cargo run --release --locked -- simulate --candidates 3 --seed 42 --trial 3189
cargo run --release --locked -- count reference/trial-3-03189.json
cargo run --release --locked -- simulate --candidates 3 --seed 42 --examples 3
cargo run --release --locked -- simulate --method star --against rcv-irv --candidates 5 --seed 20042
python3 -B tools/pilot.py
```

The [separate Python count](tools/pilot.py) receives the ballots from Rust. All 150,000 method outcomes and decision-tie flags agreed. The [pilot data](reference/pilot.json) contains the totals and selected examples.

**How we pick examples.** For each pair and filter, the comparison shows three disagreements. We favor fewer distinct rankings, then fewer distinct score rows, then the earliest trial number. The rates use every eligible election. [Study design](STUDIES.md) explains alternative experiments.
