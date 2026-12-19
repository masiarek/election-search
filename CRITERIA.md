# Which voting criteria can fail?

**Keep a counterexample and a control.** A valid failure disproves a guarantee for the specified rule. A passing control checks that the test can recognize an ordinary case. One success, or a million random successes, cannot prove the guarantee.

Consider the [five ballots in C03](EXAMPLES.md#a-star-result-worth-investigating). A criterion is a question about what the rule should do. Correct software can produce a result that fails a criterion.

| Voters | Ann | Bob | Carl |
| ---: | ---: | ---: | ---: |
| 3 | 5 | 4 | 3 |
| 2 | 0 | 3 | 5 |

## One dataset for five methods

Ann is first on three ballots and beats each other candidate 3–2. Test two criteria. Does a **first-choice majority** win? Does the candidate who beats **every rival head-to-head** win? Both tests require Ann here.

| Method | Calculation | Result on these ballots |
| --- | --- | --- |
| STAR | Totals are Ann 15, Bob 18, Carl 19. Bob wins the runoff against Carl 3–2. | Fails both tests |
| [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) | Ann has an immediate majority in instant runoff voting. | Passes both here |
| Ranked Robin | Ann wins both head-to-head comparisons. | Passes both here |
| Approval at 4+ | Ann 3, Bob 3, Carl 2. | Unresolved. Neither pass nor failure |
| Plurality | Ann 3, Bob 0, Carl 2. | Passes both here |

Approval at 3+ ties Bob and Carl with five each. Approval at 5 elects Ann. The complete scores supply the independent preferences for these tests. Approval marks alone would leave the order within the approved set unknown.

## Controls that make failures easier to check

- **First-choice majority and head-to-head tests.** Give three voters 5, 2, 0 stars for A, B, C and two voters 0, 2, 5. A wins 3–2 against C. A also wins under each other method at an Approval threshold of 3. All five pass here.
- **Approval can miss a majority.** Use three rows of 5, 4, 0 and two of 0, 5, 1 with cutoff 4. A is first on three and beats both rivals. B receives five approvals and A three.
- **RCV-IRV and Plurality can miss a head-to-head winner.** [C01](SCORES.md) gives Brook two first choices and wins over both rivals. Both methods pick Avi. Ranked Robin must elect a strict head-to-head winner whenever one exists, since that candidate alone wins every matchup.
- **Removing one loser.** Delete Carl from C03 and Bob loses to Ann. Delete Ann instead and Bob still beats Carl. These are opposite outcomes under the same fixed-score test. It assumes remaining marks stay fixed.
- **Raising a winner.** Compare the [17-voter pair](MONOTONICITY.md) in either direction. Moving a winner up differs from adding a backup choice. For a score test change only the target’s stars.

A STAR score leader losing a runoff is an intended possibility of the rule. Call it a reversal. Calling it a failure requires a separate criterion.

## What the pilot found

Each fraction counts a different winner among elections where the relevant target exists and that method decided the contest. These are three-candidate results for the [17-voter simulation](PILOT.md). Different tie rates change the denominators.

| Method | Missed a strict first-choice majority | Missed a head-to-head winner |
| --- | ---: | ---: |
| STAR | 0 / 2,268 | 84 / 9,216 |
| RCV-IRV | 0 / 2,268 | 227 / 8,257 |
| Ranked Robin | 0 / 2,268 | 0 / 9,216 |
| Approval at 3+ | 149 / 2,116 | 1,736 / 7,715 |
| Plurality | 0 / 2,268 | 985 / 7,605 |

**The zero in STAR’s first column is a useful surprise.** This run found no majority failure for STAR. C03 proves one is possible. A separate five-voter run with seed 42 found **85 misses among 31,629 eligible trials** out of 50,000 attempts. Look at how many voters, stars and ballot patterns the study permits before drawing a conclusion from zero.

## Find more examples

```sh
cargo run --release -- simulate --event majority-miss --method star --voters 5 --trials 50000
cargo run --release -- simulate --event condorcet-miss --method plurality --model rankings
cargo run --release -- simulate --event removal --method star --examples 2
cargo run --release -- count reference/ann.json
```

The Rust search currently finds misses and prints examples. The passing controls above are fixed cases. Automatic minimization, proof of global impossibility and a general criteria language remain future work. [Read the specification](FSD.md#events).
