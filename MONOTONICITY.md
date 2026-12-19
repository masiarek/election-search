# Can more support make a winner lose?

**Yes.** In [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), or instant runoff voting, gaining first choices can change which opponent a winner faces in the final round.

## What is monotonicity?

[Monotonicity](https://masiarek.github.io/star-voting-library/07_Concepts/topics/monotonicity/index.html) means a winner should keep winning when some voters move that candidate higher. Keep the same voters and candidates. On each changed ballot, keep every other candidate in the same relative order. Moving from B > A > C to A > B > C qualifies because B still ranks above C.

An **upward failure** means raising the winner makes that candidate lose. A **downward failure** means lowering a loser helps that candidate win. [Read how RCV-IRV can fail this test](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV_IRV_non_monotonicity.html) or [see why raising one STAR score preserves a win](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/properties_and_limits/STAR_monotonicity.html).

## One small example, both directions

| Voters | Original | After the change |
| ---: | --- | --- |
| 6 | A > B > C | A > B > C |
| 5 | C > A > B | C > A > B |
| 4 | B > C > A | B > C > A |
| **2** | **B > A > C** | **A > B > C** |

**Before**, A and B have six first choices each. C has five and drops out. All five transfer to A, who beats B **11–6**. The tie for first needs no decision.

**After**, only two voters move A up. A leads with eight, B falls to four and C still has five. B drops out. Those four ballots go to C, who beats A **9–8**. A wins against B and loses against C. The extra support changed the opponent.

**Read it backwards** to see a downward failure. Lowering A on those same two ballots turns A from loser to winner. The two starting elections are different. A study can therefore find very different frequencies for the two directions.

## See a second example on BetterVoting

Open the RCV-IRV race in each of these two 17-voter elections. Follow Ben as two voters move him from second to first.

| BetterVoting results | First choices | First out | Final |
| --- | --- | --- | --- |
| [Before · BV2145](https://bettervoting.com/6fj2kg/results)<br>[Full tabulation](https://masiarek.github.io/star-voting-library/method_comparisons/felsenthal_paradoxes/bv2145_6fj2kg_felsenthal_ex2.html#view-2-lh-engine) | Ada 5, Ben 6, Cleo 6 | Ada | Ben beats Cleo 9–8 |
| [After · BV2146](https://bettervoting.com/krk2px/results) | Ada 5, Ben 8, Cleo 4 | Cleo | Ada beats Ben 9–8 |

**BV2145** · [RCV-IRV rounds and transfers](https://masiarek.github.io/star-voting-library/method_comparisons/felsenthal_paradoxes/cases/cases_pages/bv2145_6fj2kg_irv.html#what-the-engine-says) · [Ranked Robin](https://masiarek.github.io/star-voting-library/method_comparisons/felsenthal_paradoxes/cases/cases_pages/bv2145_6fj2kg_ranked_robin.html#what-the-engine-says) · [Larry Hastings’s STAR report](https://masiarek.github.io/star-voting-library/method_comparisons/felsenthal_paradoxes/cases/cases_tabulated/bv2145_6fj2kg_star_tabulated.txt)

Ben has two more first choices. He now faces Ada, who beats him. In both elections [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) and STAR elect Ada.

## How often in actual election records?

Graham-Squire and McCune examined **182 U.S. elections from 2004–2022 with no first-choice majority**. Their [paper, sections 3, 5 and 6 and Table 7](https://arxiv.org/pdf/2301.12075#page=12), reports three upward cases (1.6%) and two downward cases (1.1%). Their search could miss examples. The counts measure possible outcomes of hypothetical edits. They cannot show that a voter actually made a strategic change.

| Finding | Original elections where the authors found it |
| --- | --- |
| Upward | Burlington mayor 2009, Minneapolis Ward 2 in 2021 and [the August 2022 Alaska U.S. House special election](https://masiarek.github.io/star-voting-library/method_comparisons/monotonicity/upward_monotonicity_alaska.html) |
| Downward | [San Francisco District 7 in 2020](https://masiarek.github.io/star-voting-library/method_comparisons/monotonicity/downward_monotonicity_sf.html) and Minneapolis Ward 2 in 2021 |
| At least one direction | Four distinct elections out of 182, about 2.2%. Minneapolis belongs to both groups. |

The often quoted **15%** comes from [Ornstein and Norman’s spatial model](https://sites.lsa.umich.edu/ornstein/wp-content/uploads/sites/157/2014/09/Ornstein-Norman-2014.pdf#page=6). They report roughly 15–51% upward failures across their competitive three-candidate simulations. They varied how simulated voters and candidates were positioned. Applying that range to all elections or to downward failures would change the question.

## An exact calculation with invented ballots

For each of 17 voters, pick one of the six complete orders uniformly and independently. Count each starting election once per direction if **any** valid change exists. Allow any number of voters to move a single name. Both endpoints must have a decided winner without breaking an elimination or final tie. An unrelated tie for first can remain. This model includes first-round majority winners, unlike the paper’s sample.

| Measure | Ordered elections | Share of decided starts |
| --- | ---: | ---: |
| All possible lists | 16,926,659,444,736 | — |
| Excluded for an unresolved count | 1,927,110,721,536 | — |
| Decided starting elections | 14,999,548,723,200 | 100% |
| Upward | 772,851,695,616 | 5.1525% |
| Downward | 72,631,278,720 | 0.4842% |
| Both | 0 | 0% |

With **nine** voters under the same assumptions, neither direction occurs among 9,217,536 decided starts. The rate changes with field size, voter count, ties and the distribution of preferences. Neither table is a general forecast.

## Why the check works

With three names, a winner who gains support can lose only if the other finalist goes out first. Rust shifts just enough of that finalist’s first choices to make this happen. It takes ballots that already prefer the winner over the original eliminated candidate first. This gives the new opponent the best possible chance against the winner. Any additional shifts could only help the winner in that matchup.

Only the original losing finalist could win by moving down. The original winner must be pushed into last place. Rust transfers the minimum needed to the eliminated rival by lowering that finalist alone. Each such change weakens the finalist against the rival, so further moves cannot rescue a failed attempt. Every proposed endpoint is recounted.

An [independent Python check](tools/check_monotonicity.py) follows every reachable one-position change across the 26,334 grouped starting profiles, including intermediate ties. It gets the same totals as [Rust](src/exact.rs). This reasoning is limited to three complete ranks and this tie policy. The general search across larger fields remains open.

## Print examples

```sh
cargo run --release -- exact --voters 17 --examples 1
cargo run --release -- simulate --model rankings --event upward --trials 10000 --examples 3
cargo run --release -- simulate --model rankings --event downward --trials 10000 --examples 3
```

**Later-no-harm** asks whether adding a backup choice can hurt a candidate already ranked higher. Here the voters move an existing name. A **Condorcet failure** asks whether a candidate who beats every rival head-to-head loses. That test needs only one election. [See the other criteria](CRITERIA.md).
