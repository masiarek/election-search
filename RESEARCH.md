# How should we compare voting methods?

Try the [single-voter strategy experiment](STRATEGY.md). Start with one question, such as “How often do [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) and [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) elect different candidates?” Keep the ballot model and the tie rules visible when changing the chart. Use the same voters across all methods. [Try the five-method comparison](PILOT.md).

**Want to write a paper?** [Nine research topics on STAR Voting](https://github.com/masiarek/star-voting-research-topics) are free for anyone to take and publish. They come with advice on [approaching a journal without an institution](https://github.com/masiarek/star-voting-research-topics/blob/master/HOW_TO_APPROACH.md).

## Useful starting points

| Project | Idea to borrow | Independent check |
| --- | --- | --- |
| [Wellesley voting visualization](https://palmer.wellesley.edu/~aschultz/rcv_website/website/overview.html) | Compare methods in a matrix of pairwise agreement. | Our matrix shows disagreement with counts, exclusions and ballots for each cell. |
| [VSE Sim](https://github.com/electionscience/vse-sim) | Measure modeled satisfaction and vary how people vote. | [Recount a pinned study](VSE.md) and show how changing the averaging rule moves the answer. |
| [Preferential Voting Tools](https://pref-voting.readthedocs.io/en/stable/) | Test axioms including monotonicity, and separate a utility profile from a ballot. | Match tie and ballot conventions before using it as a second implementation. |
| [PrefSampling](https://comsoc-community.github.io/prefsampling/) | Draw preference profiles from alternative models. | Save identical inputs so independent counters can be compared without sharing a generator. |
| [Yee diagram generator](https://votingmethods.net/yee/) | Show how a winner changes as a cluster of voters moves between candidates. | Hold candidates and voter spread fixed. Mark ties separately. A colored area needs a probability distribution before it can give a frequency. |
| [STAR Voting Library](https://github.com/masiarek/star-voting-library) and [star-tabulation](https://github.com/masiarek/star-tabulation) | Reuse small, worked cases and the existing Rust STAR count. | Compare winner, intermediate totals and the exact decision step. [See 20 examples](CASES.md). |

These are design references. Only the STAR crate is a dependency of the Rust counting library. The Python pilot check and the VSE Sim replication are separate tools.

## What to show with every result

1. **A question with a number.** Show hits, eligible cases, percentage and uncertainty together. Let the reader switch to the view excluding tiebreaks.
2. **An explanation of the sample.** Show candidate count, voter count, preference model, strategy, seed, unresolved cases and why a ballot was excluded.
3. **A small case.** Print the fewest distinct rankings first within a fixed field. Include the original marks, any derived ranking, and both winners. Keep the full statistical run unchanged.
4. **A sensitivity check.** Change one assumption at a time. Show the shift in percentage points, the new denominator and a paired interval on the common sample. For strategy use a separate column for backfires. For welfare show the distribution of utility losses as well as the mean.
5. **A way to verify.** Pin the input, rule versions and aggregation. Link to the smallest case that explains a discrepancy. Separate model choices from bugs in software.

## How often would a strategy work?

A voter benefits when the new winner is better according to the voter’s **original preferences**. A different winner alone is inconclusive. A strategy that helps one group can lower average satisfaction.

Take four voters ranking A > C > B, three ranking B > C > A and two ranking C > B > A. [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) eliminates C. B beats A 5–4. If two A supporters report C > A > B, A drops out with two votes. C wins 6–3. Those two voters prefer C to B. This is a successful coordinated compromise in this example. It offers no information about how predictable that outcome would be.

**Study 1 would test opportunity.** Freeze an electorate, its underlying preferences and every other ballot. For one designated voter, enumerate every legal ballot within a small field. With three candidates there are 216 ways to assign 0–5 stars, 6 complete strict orders for each ranked method, 8 [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) subsets including the empty set, and 3 [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) choices. Record the best attainable gain. An exhaustive search assumes perfect knowledge. Track the share of voters who could gain separately from the share of elections in which anyone could.

**Study 2 would test a tactic.** Before looking at outcomes, choose rules for sincere ballots, a polling error distribution and a strategy. Compare a baseline with one altered ballot, then separately with groups of stated sizes. Explicitly define how STAR scores and Approval thresholds represent sincere support. For every trial save the original preferences, information available at decision time, submitted marks and winners. Keep all other inputs fixed.

| Outcome | Calculation |
| --- | --- |
| Benefit | Acting voter prefers the new winner to the original winner. |
| Backfire | Acting voter prefers the original winner. |
| No gain or loss | Same winner or equal utility for the two winners. Report these separately. |
| Inconclusive | An unresolved decision or an incomplete search prevents a verdict. Report counts and reasons. |

Report successes per eligible **attempt**, attempts per eligible **voter**, any-benefit per **election**, and changes in social utility. A group needs an explicit definition such as “all weakly gain and at least one strictly gains.” Resample entire elections for uncertainty when observations share voters. The [first strategy experiment](STRATEGY.md) covers one designated voter and one poll. Other tactics and coalitions remain proposals. The [VSE comparison](VSE.md) checks an existing simulator’s specific scenarios.
