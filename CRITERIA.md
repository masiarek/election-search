# Which voting criteria can fail?

A **voting criterion** states what a method should guarantee. A counterexample shows one way that guarantee can fail. A **control** is an example with a known outcome that lets us check whether the test works. Passing even a million examples cannot prove a guarantee.

Consider the [five ballots in C03](EXAMPLES.md#a-star-result-worth-investigating). Each number is a score from 0 to 5 stars. Correct software can produce a result that fails a criterion.

| Voters | Ann | Bob | Carl |
| ---: | ---: | ---: | ---: |
| 3 | 5 | 4 | 3 |
| 2 | 0 | 3 | 5 |

## One dataset for five methods

Two criteria point to Ann for different reasons.

- The [majority criterion](https://masiarek.github.io/star-voting-library/07_Concepts/topics/majority_criterion/index.html) asks whether someone ranked first by **more than half the voters** wins. Ann is the unique favorite on three of five ballots.
- The [Condorcet criterion](https://masiarek.github.io/star-voting-library/07_Concepts/topics/condorcet/index.html) asks whether someone who **beats every rival one-on-one** wins. Ann beats Bob 3–2 and Carl 3–2. Voters can prefer someone to every rival in separate matchups even when relatively few rank that candidate first.

[Why a first-choice majority also wins every matchup](https://masiarek.github.io/star-voting-library/07_Concepts/topics/majority_criterion/condorcet_implies_majority.html) · [See the tabulated STAR election](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/cases/cases_pages/three_winners_cw_score_runoff.html#what-the-engine-says)

| Method | Calculation | Result on these ballots |
| --- | --- | --- |
| [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) | Totals are Ann 15, Bob 18, Carl 19. Bob wins the runoff against Carl 3–2. | Fails both tests |
| [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) | Ann has an immediate majority in instant runoff voting. | Passes both here |
| [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) | Ann wins both head-to-head comparisons. | Passes both here |
| [Approval at 4+](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) | Approve every score of 4 or 5. Ann and Bob tie with 3 each. Carl has 2. | Unresolved under the study rules |
| [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) | Ann 3, Bob 0, Carl 2. | Passes both here |

Approval at 3+ ties Bob and Carl with five each. Approval at 5 elects Ann. The complete scores supply the independent preferences for these tests. Approval marks alone would leave the order within the approved set unknown.

## Controls that make failures easier to check

- **[First-choice majority and head-to-head tests](#one-dataset-for-five-methods).** Give three voters 5, 2, 0 stars for A, B, C and two voters 0, 2, 5. A wins 3–2 against C. A also wins under each other method at an Approval threshold of 3. All five pass here.
- **[Approval can miss a majority](https://masiarek.github.io/star-voting-library/method_comparisons/approval_majority_criterion/index.html).** This test compares first choices with the number of voters willing to approve each candidate. Use three rows of 5, 4, 0 and two of 0, 5, 1 with cutoff 4. A is first on three and beats both rivals. B receives five approvals and A three.
- **[Missing a Condorcet winner](https://masiarek.github.io/star-voting-library/07_Concepts/topics/condorcet/index.html).** In [C01](SCORES.md) Brook gets two first choices and beats both rivals head-to-head. [See the counts on BetterVoting · BV2192](https://bettervoting.com/6bry7c/results). RCV-IRV and Plurality both pick Avi. Ranked Robin must elect a strict head-to-head winner whenever one exists, since that candidate alone wins every matchup.
- **[Removing one loser](https://masiarek.github.io/star-voting-library/07_Concepts/topics/spoiler_effect.html).** This test for a spoiler asks whether deleting a losing candidate changes the winner while the remaining scores stay fixed. Delete Carl from [C03](EXAMPLES.md#a-star-result-worth-investigating) and Bob loses to Ann. Delete Ann instead and Bob still beats Carl.
- **[Raising a winner](MONOTONICITY.md#what-is-monotonicity).** Monotonicity asks whether making a winner more popular can cost them the election. Move that name up while preserving everyone else’s relative order, or raise only that candidate’s score. [Watch the winner change with 17 voters](MONOTONICITY.md#one-small-example-both-directions).
- **[Adding a backup choice](https://masiarek.github.io/star-voting-library/01_STAR/05_Practice/ex10_later_no_harm.html).** Later-no-harm asks whether expressing a later preference can hurt someone already ranked higher. Keep the earlier choices fixed and add the backup.

A [STAR runoff reversal](EXAMPLES.md#runoff-reversal) means the candidate with the most stars lost the final head-to-head vote. The reversal alone tells us nothing about whether a majority or Condorcet winner existed.

## What the pilot found

Read each fraction as **misses divided by eligible elections**. In the first column an election qualifies when someone has a first-choice majority. In the second, someone must beat every opponent head-to-head. Each method must also name a winner. Ties can therefore change the denominator. These are three-candidate results from the [17-voter simulation](PILOT.md#methodology).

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
