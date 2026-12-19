# How often does it happen?

Finding a counterexample establishes that something **can** happen. A frequency needs a population, a way to draw from it and a denominator. This page proposes a first experiment and gives a tiny calculation that anyone can verify. The [completed pilot](PILOT.md) uses distinct scores to allow five-way comparisons.

## Four outcomes

Two voters choose between A and B. Each independently has a 50% chance of scoring A 5 stars and B 4, or the reverse. Write A or B for the favorite. All four ordered outcomes below are equally likely.

| Favorites | Stars A, B | [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) runoff | Approve 4+ | Approve 5 only |
| --- | --- | --- | --- | --- |
| AA | 10, 8 | A wins 2–0 | 2–2 | A wins 2–0 |
| AB | 9, 9 | 1–1 | 2–2 | 1–1 |
| BA | 9, 9 | 1–1 | 2–2 | 1–1 |
| BB | 8, 10 | B wins 2–0 | 2–2 | B wins 2–0 |

**[Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) ties for the lead in 4 of 4 trials at the lower cutoff and 2 of 4 at the higher one.** STAR has a tied runoff in 2 of 4. In both split outcomes, the totals tie 9–9 and each candidate gets five stars from one voter. A last-resort decision would be needed. No lot was used in this exercise.

Two tied score leaders in a two-candidate contest both advance. **Zero of four** trials need a finalist selection tiebreak. Two trials have a unique score leader and an untied runoff. Neither reverses, so the conditional reversal rate is **0/2**. With Approval at 4+, there are zero jointly decided trials. Its winner disagreement rate with STAR is **undefined**.

These are exact probabilities for an invented two-voter model. The table is an answer key for the future program. It provides no estimate for public elections.

## A proposed first study

**Question.** On the same synthetic electorates, how frequently do STAR and Approval need a tie decision, and how often do their winners differ?

| Choice | Proposed starting setting |
| --- | --- |
| Population | Three candidates. Separate runs with 9 and 10 voters to expose odd and even voter effects. |
| Model | Each voter independently assigns each candidate an integer from 0 to 5, with all six values equally likely. Keep equal scores, all-zero rows and all-five rows. |
| Methods | Give STAR those exact stars. Derive two Approval ballots from each row using cutoffs of 3+ and 4+. Keep the electorate identical for each comparison. |
| Budget | 10,000 independent electorates per voter count. Save up to 10 examples per event while completing the whole run. |
| Reproduction | Record a generator name, version, seed, trial indexing and conversion rules before starting. The proposed seed is 42. A seed by itself cannot specify a generator. |
| Outcomes | STAR selection ties, runoff ties, use of each tiebreak step, Approval top ties, E2 reversals and E6 disagreements. Compare each Approval cutoff separately. |
| Unresolved cases | Stop before drawing lots. Retain tied trials in tie rates, exclude undecided results from winner comparisons and publish their counts. |

This is a stress test of the counting rules. Independent uniform scores are a deliberately simple assumption. They do not model campaign dynamics, preferences in a particular city or the chance that actual voters use a scale in a particular way.

For the ranked comparison, start a **separate** study. Draw a complete ranking uniformly from all six permutations for each voter. Send the identical rankings to [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) and [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html). State how many trial counts end in ties. Mixing strict ballots and tie-permitting ballots changes the experiment.

A later study could generate underlying preferences and apply different scoring or approval strategies. Report each model separately. [The Library’s model guide](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html) describes alternatives.

## Ties

We ran a separate check allowing equal scores. With three names, ten voters, 5,000 independent uniform score elections and seed 42, **387** STAR counts needed a decision for finalist selection. Head-to-head settled 274. Of the 113 reaching five-star counts, 73 were settled there and 40 stayed tied. Of the 4,960 counts reaching the runoff, 834 tied. Total stars decided 720 of these, five-star counts decided 79 and 35 needed a lot. No lot was drawn.

```sh
cargo run --release -- simulate --model stars --method star --event tie --trials 5000 --voters 10 --examples 0
```

**Report the decision first.** A STAR tie for a finalist slot, a tied runoff, an Approval top tie and a tie for elimination in RCV-IRV are four different events. Compare the same question across methods by also reporting “any decision tie per election” and “unable to finish without an external choice.”

| Metric | Numerator | Denominator |
| --- | --- | --- |
| Any decision tie | Trials with at least one decision tie for the method | All valid trials counted for that method |
| Stage tie | Trials with a decision tie at this stage | Trials reaching this stage |
| Step reached | Tied decisions where the named measure was evaluated | Tied decisions at this stage |
| Step narrowed | Evaluations reducing the group while leaving an open decision | Evaluations of that step |
| Step decisive | Tied decisions completed by that step | Tied decisions at this stage |
| Success when attempted | Decisions completed by that step | Evaluations of that step |
| Lot needed | Decisions still tied after numerical checks | Tied decisions at this stage |
| Lot applied | Decisions actually settled by a recorded order | Tied decisions at this stage |

An RCV-IRV election can have several elimination decisions. Count it once in the election-level rate and keep each decision in the stage report. A single STAR election can have ties at both stages. Reached counts can overlap. Decisive steps plus unresolved decisions must partition the tied decisions within each stage.

The [ice cream case](CASES.md#c11) needs a five-star comparison to choose a finalist and total stars to decide a tied runoff. That is one election with two decisions.

## Counting the right things

A **profile** groups voters with the same ballot. For three names there are six possible strict rankings. Seven voters yield **792** grouped profiles, but **279,936** ordered lists of ballots. If each voter independently chooses one of six orders, a unanimous profile occurs in one list, while a profile splitting 4 and 3 between two particular rankings occurs in 35 lists. Giving each profile one vote answers a different question.

For a full grouped enumeration with independent uniform voters, weight each profile by the number of ways to arrange it, given by the factorial of voter count divided by the product of factorials of each group size. Report unweighted profile shares separately. Keep candidate labels fixed unless a symmetry argument also preserves every tie policy. A published priority order can break this symmetry.

The first ranked search over 3 through 9 voters has **4,977** grouped profiles with three labeled candidates and no omitted names. Check the size before running. Three candidates on a 0–5 ballot already give 216 possible score rows. Exhaustive search becomes expensive quickly.

## What each report must disclose

1. **Plan.** Record the event definitions, population, paired inputs, budgets, policy IDs, seed, generator, software version and unit of analysis.
2. **Flow.** For each metric, attempted = invalid + eligible + ineligible. Use a single primary exclusion reason per trial in that calculation. Track secondary reasons separately. If the generator violates its contract, stop and mark the run incomplete.
3. **Counts.** Print hits, eligible trials and their fraction together. Also report the unconditional share of all valid trials when it answers a different question. A zero denominator has no rate.
4. **Paired comparison.** For a yes/no event on eligible paired trials report both, STAR only, Approval only and neither. Their sum equals the paired denominator. The difference in rates is (STAR only − Approval only) divided by paired trials. Give a separate row for the share with different winners.
5. **Uncertainty.** For independent random trials use a 95% Wilson interval per proportion. For paired differences resample whole electorates together, recording the bootstrap seed and repetition count. Label intervals descriptive during exploratory searches. Exact enumerations do not need sampling intervals.
6. **Examples.** Include replay records, the first few selected by stable trial ID, and any reduced copies separately. Never treat a collection of rare finds or handpicked test cases as a random sample.

A run that stops on its first discovery, adaptively searches for rare cases or uses an incomplete enumeration cannot supply an ordinary frequency estimate. Discover a pattern first, freeze its definition and test it again on fresh trials.

[Review the assumptions](DECISIONS.md#d4) · [See the rate tests](TESTS.md#acceptance-tests)
