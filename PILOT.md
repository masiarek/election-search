# When do the five methods disagree?

Explore **30,000 synthetic elections** counted in Rust. Choose a field size and two methods to see how often they picked different winners. Open a trial for its score ballots, rankings and counts. The first comparison uses [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), or instant runoff, and Ranked Robin.

<!-- pilot -->

## Why the denominator matters

| Candidates | RCV-IRV vs. Ranked Robin | STAR vs. RCV-IRV | RCV-IRV stopped at a tie |
| ---: | ---: | ---: | ---: |
| 3 | 575 / 8,734 · 6.58% | 593 / 8,881 · 6.68% | 1,116 of 10,000 |
| 4 | 816 / 6,510 · 12.53% | 821 / 6,538 · 12.56% | 3,457 of 10,000 |
| 5 | 681 / 3,780 · 18.02% | 712 / 3,799 · 18.74% | 6,196 of 10,000 |

Each pair uses only elections where both rules found a winner. With 17 voters and five candidates, a tied last place is common. A real jurisdiction may apply a different tiebreak. These percentages describe the remaining subset, and the subsets change across columns. The increase across field sizes cannot be attributed to more candidates alone.

For three names, the [exact ranking calculation](RANKED.md) can also be run with 17 voters. Its RCV-IRV versus Ranked Robin rate is **6.69%**, inside the pilot’s **6.08–7.12%** 95% Wilson interval. That comparison works because the generated scores induce uniformly random strict orders.

## How the simulated voters vote

For each of 17 voters we draw distinct whole stars from 0 through 5 for each candidate, without replacement within a ballot. Each ordered assignment is equally likely. A new voter starts with all six values available. STAR uses the original stars. Ranked Robin and RCV-IRV use the same descending order. Approval counts every score of 3 or higher. Plurality counts one favorite. All five methods share each trial.

The trial numbers start at 1. To inspect trial 3-03885, run `cargo run --release -- simulate --trial 3885`. For a larger field add the appropriate candidate count and seed. SplitMix64 version 1 uses seeds 42, 10042 and 20042 for the three field sizes. There are 10,000 trials per size. We keep the three disagreements with the fewest distinct rankings, then the fewest distinct score rows, then the lowest trial ID. The examples illustrate patterns. They have no extra weight in the rates.

The rule for distinct stars avoids inventing an order from a tie. It also rules out equal support in a runoff. The odd voter count rules out a tied head-to-head vote. A separate [tie study](STUDIES.md#ties) includes equal scores. A [score sensitivity example](SCORES.md) shows what the rankings alone leave unknown.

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

```sh
cargo run --release -- simulate --candidates 3 --seed 42 --examples 3
cargo run --release -- simulate --method star --against rcv-irv --candidates 5 --seed 20042
python3 -B tools/pilot.py
```

The [Rust generator](examples/pilot.rs) supplies each trial to a [separate Python count](tools/pilot.py). All 150,000 method outcomes and decision-tie flags agreed. The raw counts and selected examples are in the [pilot data](reference/pilot.json). The trial model is a teaching example. [Study design](STUDIES.md) explains alternatives.
