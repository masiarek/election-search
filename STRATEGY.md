# Can one voter get a better result?

**Sometimes.** In the [five-method pilot](PILOT.md), we held 16 people’s ballots fixed and let the first voter try a different ballot. For [STAR Voting](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), a better outcome was possible in 512 of 9,997 decided elections. A tactic based on a five-person poll actually helped in 114 cases and backfired in 285. The answers depend on the specific tactic, tie policy and starting ballots.

[Can you get a better result only by lowering your favorite?](https://masiarek.github.io/star-voting-library/07_Concepts/topics/favorite_betrayal_and_later_no_harm.html) That is a narrower question. Our pilot counts any beneficial change, including changes that keep the favorite at five stars. [Wolk, Quinn and Ogren’s strategy study](https://link.springer.com/article/10.1007/s10602-022-09389-3#Sec9) measures the size and direction of changes in simulated voter satisfaction. The percentages here count elections.

## Two questions with different answers

We used the same 10,000 three-candidate elections with 17 voters and seed 42. Each simulated voter has three distinct whole-star values from 0 to 5. A voter benefits if the new winner has a higher **original** value for that voter. The submitted ballot can change. The values used to judge the outcome stay fixed.

**Opportunity with perfect information.** For each method start with a decided baseline. Could the designated voter submit any ballot that makes a preferred candidate win outright under the study rules? Check legal alternatives until the first improvement or the end of the list. There are 216 ways to score three candidates in STAR, six complete rankings, eight possible [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) ballots including the empty set and three possible [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) votes. Unresolved outcomes give no confirmed improvement.

| Method | Decided starts | Improvement possible | Share |
| --- | ---: | ---: | ---: |
| [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) | 9,997 | 512 | 5.12% |
| [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) | 8,884 | 139 | 1.56% |
| [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) | 9,816 | 167 | 1.70% |
| [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) | 8,279 | 0 | 0% |
| [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) | 8,078 | 0 | 0% |

**One tactic with limited information.** Take the top choices of voters 2 through 6 as a poll. Skip a poll with a tie across the two leading slots. The acting voter chooses their preferred poll finalist. In STAR they give that finalist five stars and the other zero while keeping the third candidate’s score. In Approval they approve the preferred finalist and withhold approval from the other. In the ranked methods they move the preferred finalist to first, preserving the other two names’ order. In Plurality they back that finalist.

## What happened when the ballot changed?

| Method | Attempts | Unresolved after | Helped | Hurt | Same winner |
| --- | ---: | ---: | ---: | ---: | ---: |
| STAR | 6,968 | 15 | 114 | 285 | 6,554 |
| RCV-IRV | 2,178 | 263 | 43 | 154 | 1,718 |
| Ranked Robin | 2,446 | 52 | 35 | 205 | 2,154 |
| Approval | 2,447 | 374 | 0 | 0 | 2,073 |
| Plurality | 1,951 | 344 | 0 | 68 | 1,539 |

An attempt requires a decided starting contest, a clear pair in the poll and a ballot that actually changes. Every row sums to its attempt count. For STAR the 6,953 decided attempts give a benefit rate of **1.64%** and a harm rate of **4.10%**. The different methods change different ballots. Direct comparisons of the raw counts can be misleading.

**Why two zeroes?** A single Plurality voter starting with their favorite cannot move a vote away from a less-preferred winner. An additional vote for a challenger can at best tie a unique winner. For Approval with a fixed sincere threshold, improving a preferred challenger’s margin over the winner by two would require dropping an approved winner while adding a previously unapproved, more-preferred challenger. That contradicts the starting threshold. These limits disappear in other settings, such as groups of voters or a tiebreak that can elect the challenger.

[Who is strategic in each of the six VSE scenarios?](VSE.md#what-the-six-colors-mean)

## Check two STAR examples

Letters A, B and C follow the column order. Only voter 1 changes a ballot.

| Trial | Five-person poll | Original stars | Submitted stars | Result |
| --- | --- | --- | --- | --- |
| 159 · helps | 0, 1, 4 | 5, 3, 1 | 5, 5, 0 | C wins originally. A wins after the change. |
| 5 · backfires | 2, 1, 2 | 2, 4, 1 | 5, 4, 0 | B wins originally. A wins after the change. |

**Trial 159** · [STAR count before](docs/counts/strategy-159-before.txt) · [STAR count after](docs/counts/strategy-159-after.txt)

The totals are 47, 41, 42. C beats A 9–8. The edit gives totals of 47, 43, 41. B replaces C in the runoff, and A and B tie 8–8 with one equal ballot. A wins on stars. The voter’s utility rises from 1 to 5.

**Trial 5** · [STAR count before](docs/counts/strategy-5-before.txt) · [STAR count after](docs/counts/strategy-5-after.txt)

The totals are 44, 45, 41 and B beats A 9–8. The poll misses B. The voter boosts A, producing 47, 45, 40. A now beats B 9–8. The voter’s utility falls from 4 to 2.

## Repeat the experiment

```sh
cargo run --release --locked --example strategy
cargo run --release -- simulate --trial 159 --json > original.json
cargo run --release -- count original.json
```

[Study code](examples/strategy.rs) · [Outcome counts and first cases](reference/strategy.json) · [Further research](RESEARCH.md)

A [second calculation](tools/check_strategy.py) independently reproduced all 45 aggregate counts from the same input profiles. These are descriptive results for one designated voter per election. They give no general ranking of resistance to strategic voting. Future experiments could vary the poll size, information quality, tie rules and coalition size. [VSE Sim](VSE.md) asks a separate question about average social utility.
