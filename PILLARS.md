# Can we test the five goals of a good voting system?

Yes. Start by asking **what observation would change our minds**. We can simulate a voting tactic, count the choices a ballot permits and check whether two opposite ballots cancel. To learn how easily people use a ballot, we need to watch people use it.

The [Equal Vote Coalition](https://www.equalvote.org/criteria) proposes five broad goals. The tests below are ways to investigate each one. We use several measures because the same election can look good on one and poor on another.

| Goal | A question we can test | How to read the result |
| --- | --- | --- |
| [Equality](#can-opposite-ballots-cancel) | Can two opposite ballots cancel? | Check the winner and the chances in a tie. |
| [Honesty](#can-a-voter-gain-by-changing-a-ballot) | Does a tactic help the voter who tries it? | Count improvements, backfires, unchanged winners and unresolved counts. |
| [Accuracy](#what-would-count-as-the-right-winner) | Which outcome should count as a success? | Choose a standard before comparing results. |
| [Expressiveness](#what-can-a-ballot-say) | Can I show a tie or a small gap between two favorites? | Count the messages a voter can send and examine what gets lost. |
| [Simplicity](#who-finds-it-simple) | Can people cast, explain and verify a vote? | Measure each task separately. |

[Try the STAR tiebreak](#a-star-tie-that-changes) · [Simulate vote splitting](SPLIT.md)

## Can opposite ballots cancel?

The [Coalition’s test of balance](https://www.equalvote.org/equalvote) asks whether another voter can offset your ballot. [Wolk and colleagues, Definition 3, pp. 323–324](https://link.springer.com/article/10.1007/s10602-022-09389-3#FPar4) make this precise. For each legal ballot, there must be a ballot with the opposite preferences such that adding **both** to *any* existing set of ballots leaves the outcome unchanged. The order in which the ballots arrive must also make no difference. If a draw decides the result, every candidate’s winning probability must stay the same.

Does a voter have to be able to break any tie in favor of their favorite? **No.** The test asks what happens when we add the pair, even if the election starts with a clear winner. A rule can pass this test and still be vulnerable to strategic voting or a [spoiler](SPLIT.md). Those tests change different things.

### What cancels in each method?

| Method | Add a ballot and its opposite |
| --- | --- |
| [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) | Start at 1–1–1. A vote for A and a vote for B leave 2–2–1. No single second mark restores the three-way tie. |
| [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) | Approve A and C, then approve only B. Each candidate gains one. Complementary sets always preserve approval margins when every subset is allowed. |
| [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) | Reverse the ranking. A > B > C and C > B > A add one vote on each side of every matchup. Rules based on pairwise wins and margins keep their results. |
| [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) | In instant runoff, that pair starts by adding one vote each to A and C, with none for B. That can change who drops out. |
| [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/properties_and_limits/equally_weighted_vote.html) | Subtract each score from 5. Every total gains five stars and each head-to-head margin stays fixed. A tiebreak that counts five-star scores needs its own check. |

Comet wins both elections.

- **Original ballots** · [BetterVoting · BV2219](https://bettervoting.com/36f4v2/results) · [Full tabulation](docs/cases_tabulated/bv2219_36f4v2_tabulated.txt)
- **With the opposite pair** · [BetterVoting · BV2220](https://bettervoting.com/q8q9m7/results) · [Full tabulation](docs/cases_tabulated/bv2220_q8q9m7_tabulated.txt)

### A STAR tie that changes

Start with two ballots, **4, 0, 0** and **0, 4, 0**, in A, B, C order. A and B tie on stars, runoff votes and five-star scores. Assume an equal draw, giving each finalist a 50% chance.

Add **5, 2, 0**. A now wins the runoff 2–1. Can a voter who prefers C to B to A restore the original draw?

Try the mirror ballot **0, 3, 5**. Together, the two new ballots give each finalist five more stars and one more runoff vote. Of the two finalists, only A gets five stars on a ballot. The [tiebreak used in this study](EXAMPLES.md#which-tiebreak-mattered) counts how many voters gave each finalist five stars when both runoff votes and total stars are tied.

| Check | Before | With both ballots |
| --- | --- | --- |
| Stars for A, B, C | 4, 4, 0 | 9, 9, 5 |
| Runoff votes for A and B | 1–1 | 2–2 |
| Five-star scores for A and B | 0–0 | 1–0 |
| Under the study’s tie rules | Draw needed | **A wins** |

<!-- balance -->

**Could another opposite ballot restore the draw?** There are 20 ways to score C above B above A using whole stars from 0 to 5. B can get at most 4 because C must score higher. A and B always reach the runoff and split it 2–2. If their totals tie, only A has a five-star score among the finalists. Every choice produces a definite winner.

**Nineteen reverse ballots elect A. One elects B.** Give A, B and C 0, 4 and 5 stars to see B win on total stars. None of the 20 restores the draw.

That is a counterexample to full cancellation **for this STAR tiebreak rule**. The main counts balance exactly. A variant that settles the remaining tie by an independent draw after comparing total stars would preserve the draw in this example. [Read the STAR count](docs/counts/balance.txt) · [Check every reverse ballot in Rust](tests/balance.rs)

### Why opposite rankings can change an elimination

Take three A > B > C ballots, three B > A > C ballots and two C > B > A ballots. Add one A > B > C and one C > B > A at a time. If every such pair canceled, two pairs would cancel too.

| Opposite pairs added | First choices A, B, C | RCV-IRV | Ranked Robin |
| --- | --- | --- | --- |
| 0 | 3, 3, 2 | C drops out. B wins 5–3. | B |
| 1 | 4, 3, 3 | B and C tie for last. The study stops. | B |
| 2 | 5, 3, 4 | B drops out. A wins 8–4. | B |

The matchup margins never change. B beats A and C throughout. With two pairs, B has the fewest first choices. Compare this with [monotonicity](MONOTONICITY.md), which changes existing rankings, and [vote splitting](SPLIT.md), which changes the candidates.

## Can a voter gain by changing a ballot?

Pick a voter, keep their original values for the candidates and count the sincere ballots. Change only that voter’s ballot. An improvement means the new winner has a higher **original** value for that voter. A backfire means the winner has a lower value.

In [one STAR experiment](STRATEGY.md#what-happened-when-the-ballot-changed), a poll-based tactic helped 114 times and backfired 285 times in 6,968 attempts. The winner stayed the same 6,554 times and 15 results were unresolved. The voter used a five-person poll. A voter who knows every other ballot could choose a different tactic. [Who uses strategy in the six-color chart?](VSE.md#what-the-six-colors-mean)

## What would count as the right winner?

[Five voters give three answers](CRITERIA.md#one-dataset-for-five-methods). Ann is first on three ballots and beats everyone head-to-head. Carl receives the most stars. Bob wins the STAR runoff. Each result answers a different question.

To measure a [Condorcet miss](CRITERIA.md#what-the-pilot-found), count elections where someone wins every matchup and the method elects someone else. To measure [voter satisfaction efficiency](VSE.md#what-the-six-colors-mean), compare the winner’s average value to a random choice and the highest attainable average. A voter’s simulated values, a ballot’s marks and the resulting winner are three separate pieces of information.

## What can a ballot say?

With three candidates, choose-one has **3** possible marks. Unrestricted Approval has **8** subsets including everyone and no one. A complete ranking with no ties has **6** possible orders. If equal ranks are allowed there are **13** complete orders including ties. A 0–5 star ballot has **216** possible score triples, counting a blank as zero.

Those are counts of possible messages. Some messages have the same effect on the result. [Give Brook one star or three](SCORES.md#what-if-only-the-rankings-survived) to see a change that a strict ranking cannot capture. [Read four sample ballots](EXAMPLES.md#four-ways-to-mark-a-star-ballot).

## Who finds it simple?

Test three tasks separately. Ask a voter to mark an intended preference. Ask a reader to predict the winner from a small table. Ask a second counter to reproduce it and locate a planted error. For each task record completion time, mistakes and requests for help. Rotate the order of the methods so practice does not favor the last one.

A program can measure counting time and the number of rounds or comparisons. A [short voting instruction](SCORES.md#how-to-read-a-star-ballot) and an [independent check of a count](EXAMPLES.md#four-candidates-on-11-stars) are separate goals. We have no participant study here, so we make no claim about which ballot people find easiest.
