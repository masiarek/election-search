# Which voting criteria can fail?

A **voting criterion** states what a method should guarantee. A counterexample shows one way that guarantee can fail. A **control** is an example with a known outcome that lets us check whether the test works. Passing even a million examples cannot prove a guarantee.

[Can we measure Equal Vote’s five goals?](PILLARS.md) · [Test opposite ballots](PILLARS.md#a-star-tie-that-changes) · [Try splitting a 60–40 majority](SPLIT.md)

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

BetterVoting drew Ann to resolve the Approval tie. The study leaves a tie unresolved when it needs a draw.

[BetterVoting · BV2313](https://bettervoting.com/rvp9tj/results) · [Full tabulation](docs/cases_tabulated/bv2313_rvp9tj_tabulated.txt)

Approval at 3+ ties Bob and Carl with five each. Approval at 5 elects Ann. The complete scores supply the independent preferences for these tests. Approval marks alone would leave the order within the approved set unknown.

## Controls that make failures easier to check

### Does the method elect the majority favorite?

The [first-choice majority test](https://masiarek.github.io/star-voting-library/07_Concepts/topics/majority_criterion/index.html) counts voters who put a candidate **alone at the top**. The [head-to-head test](https://masiarek.github.io/star-voting-library/07_Concepts/topics/condorcet/index.html) counts how many prefer that candidate to each opponent, one matchup at a time. A first-choice majority guarantees a win in every matchup. The reverse can fail.

**All five methods pass this example.** In A, B, C order, three voters give 5, 2, 0 stars and two give 0, 2, 5. A is first for three of five voters and beats both rivals 3–2. All five methods elect A when the Approval cutoff is 3 stars. [Check the STAR runoff](docs/counts/majority-control.txt).

**[Approval can miss a majority.](https://masiarek.github.io/star-voting-library/method_comparisons/approval_majority_criterion/index.html)** Now three voters give 5, 4, 0 stars and two give 0, 5, 1. With a cutoff of 4, all five approve B and three approve A. B wins even though the same three voters prefer A to B and A to C. The approval count measures how many voters accept a candidate. It cannot tell which of two approved candidates a voter prefers. [See why STAR elects A here](docs/counts/approval-control.txt).

### Does the method elect the head-to-head winner?

A [Condorcet winner](https://masiarek.github.io/star-voting-library/07_Concepts/topics/condorcet/index.html) beats every rival in a separate contest. In [C01](SCORES.md#one-election-with-two-winners), just two of nine voters put Brook first. Yet Brook beats Avi 5–4 and Cole 6–3. **No one has a first-choice majority**, so only the head-to-head test applies. RCV-IRV and Plurality pick Avi. Ranked Robin elects Brook because Brook alone wins both matchups.

[BetterVoting · BV2192](https://bettervoting.com/6bry7c/results) · [Full tabulation](docs/cases_tabulated/bv2192_6bry7c_tabulated.txt)

### Can removing one loser change the winner?

The [spoiler test](https://masiarek.github.io/star-voting-library/07_Concepts/topics/spoiler_effect.html) measures whether the result depends on a losing candidate being in the race. Remove one loser, leave everyone else’s scores unchanged and count again.

In [C03](EXAMPLES.md#a-star-result-worth-investigating), Bob wins STAR. **[Remove Carl](docs/counts/c03-without-carl.txt)** and Ann beats Bob 3–2. **[Remove Ann](docs/counts/c03-without-ann.txt)** and Bob still beats Carl 3–2. Only Carl’s removal changes the winner. The test holds scores fixed because rescoring would change two things at once.

[Move votes between two similar candidates](SPLIT.md) to compare vote splitting with a change of winner.

### Can raising a winner make that candidate lose?

[Monotonicity](MONOTONICITY.md#what-is-monotonicity) tests the effect of more support **for the winner**. Move the winner up on some ballots, preserving the order of the other names. On score ballots, raise only the winner’s score. A loss after that change is a failure.

[Follow 17 voters through both counts](MONOTONICITY.md#one-small-example-both-directions). Two voters move the winner up. That changes who drops out first in RCV-IRV and who faces the winner in the final round.

### Can adding a backup hurt your favorite?

[Later-no-harm](https://masiarek.github.io/star-voting-library/01_STAR/05_Practice/ex10_later_no_harm.html) tests what happens when you add support **for a lower choice** while keeping your earlier choices fixed.

Four voters give Amir 5 stars each. When they give Bess zero, Amir beats Cato 6–3. When they give Bess 3 stars each, she gains 12 stars, reaches the STAR runoff and beats Amir 5–4. Amir still has 24 stars. His opponent changed.

- **Bess gets zero stars** · [BetterVoting · BV2195](https://bettervoting.com/g6q42v/results) · [Full tabulation](docs/cases_tabulated/bv2195_g6q42v_tabulated.txt)
- **Bess gets three stars** · [BetterVoting · BV2196](https://bettervoting.com/yyhj9x/results) · [Full tabulation](docs/cases_tabulated/bv2196_yyhj9x_tabulated.txt)

**A single voter is enough.** Start with Bess at 13. Just one Amir voter adds three stars for Bess. That puts Bess at 16, ahead of Cato’s 15. The voter still supports Amir in the runoff. Bess wins because the other five voters prefer Bess to Amir.

### Must I put my favorite second?

[Try both questions with the same nine voters](https://masiarek.github.io/star-voting-library/07_Concepts/topics/favorite_betrayal_and_later_no_harm.html). This time you prefer Cato to Bess to Amir. In RCV-IRV every Cato-first ballot leaves Bess last in first choices. Amir wins 6–3. Add Bess second and nothing changes. Put Bess **first** and Cato leaves instead. Bess wins 5–4. **Favorite Betrayal** asks whether you can get your best available result while still giving your favorite top support. **Later-No-Harm** asks what happens when you keep the top mark fixed and add a backup.

- **Change one ballot** · [BetterVoting · BV2338](https://bettervoting.com/vch6mr/results) · [Full tabulation](docs/cases_tabulated/bv2338_vch6mr_tabulated.txt)
- **Can STAR also reward moving a favorite down?** [Check all 36 ways to keep Aster at five](https://masiarek.github.io/star-voting-library/07_Concepts/topics/favorite_betrayal_and_later_no_harm.html#can-star-also-create-an-incentive-to-betray-a-favorite) · [BetterVoting · BV2339](https://bettervoting.com/6q238g/results) · [Full tabulation](docs/cases_tabulated/bv2339_6q238g_tabulated.txt)

For comparison, these earlier exercises change several voters at once.

| Change | Starting ballots | Changed ballots |
| --- | --- | --- |
| Nine people lower Aster’s score. | [BetterVoting · BV2206](https://bettervoting.com/7mckyg/results) · [Full tabulation](docs/cases_tabulated/bv2206_7mckyg_tabulated.txt) | [BetterVoting · BV2207](https://bettervoting.com/b6xrdr/results) · [Full tabulation](docs/cases_tabulated/bv2207_b6xrdr_tabulated.txt) |
| Two people rank Center above Left. | [BetterVoting · BV2227](https://bettervoting.com/3xgkck/results) · [Full tabulation](docs/cases_tabulated/bv2227_3xgkck_tabulated.txt) | [BetterVoting · BV2228](https://bettervoting.com/bgcmxx/results) · [Full tabulation](docs/cases_tabulated/bv2228_bgcmxx_tabulated.txt) |

[Wolk, Quinn and Ogren, section 3](https://link.springer.com/article/10.1007/s10602-022-09389-3#Sec3) discuss both guarantees. One counterexample answers whether a failure is possible. [Testing how often a tactic pays](STRATEGY.md) requires a model and a defined starting ballot.

### Is a runoff reversal a criterion failure?

A [STAR runoff reversal](EXAMPLES.md#runoff-reversal) means the candidate with the most stars lost the final head-to-head vote. The reversal alone tells us nothing about whether a majority or Condorcet winner existed.

## What the pilot found

Read each fraction as **misses divided by eligible elections**. In the first column an election qualifies when someone has a first-choice majority. In the second, someone must beat every opponent head-to-head. Each method must also name a winner. Ties can therefore change the denominator. These are three-candidate results from the [17-voter simulation](PILOT.md#methodology).

For example, **84 / 9,216 ≈ 0.91%** means STAR elected someone else in 84 of the 9,216 elections with a head-to-head winner and a resolved STAR count. Each election counts once, even if the winner lost several matchups.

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
