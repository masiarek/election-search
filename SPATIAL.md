# Voters on a line · Who misses the Condorcet winner?

Suppose voters and candidates stand on a line. Each voter prefers nearby candidates. One candidate beats every rival in a one-on-one vote. That candidate is the **[Condorcet winner](LEARN.md#words-used-on-this-site)**. Our [research question](LEARN.md#research-questions-worth-asking) asks how often each voting method elects someone else as the field grows from 3 to 10 candidates.

The five methods are [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html), [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) and [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html). The hypothesis was that RCV-IRV’s failure rate rises with the number of candidates, through [center squeeze](https://en.wikipedia.org/wiki/Center_squeeze), while STAR and Ranked Robin stay close to zero.

## The answer in one table

**Select a candidate count** for an illustration, a BetterVoting election and a full report. The small worked examples use fewer voters. Each section also links to a 101-voter example from this spatial model.

**Among elections each method could decide**, RCV-IRV missed the Condorcet winner 34% of the time with three candidates and 69% with ten. STAR’s rate rose from 4% to 32%. Ranked Robin elected the Condorcet winner in every trial.

At each field size, all five methods count the same 100,000 simulated elections with 101 voters and seed 42. The first number in parentheses counts misses. The second counts elections the method could decide. **Those totals can differ sharply.** With ten candidates, RCV-IRV decided 18,318 of 100,000 elections and STAR decided 91,913. [See what happens with more voters](#does-the-number-of-voters-matter).

<!-- spatial:headline -->
| Candidates | STAR | RCV-IRV | Ranked Robin | Approval | Plurality |
| ---: | ---: | ---: | ---: | ---: | ---: |
| [3](FIELD_EXAMPLES.md#3-candidates) | 4.02% (3,986 of 99,196) | 33.90% (33,463 of 98,703) | 0.00% (0 of 100,000) | 19.62% (18,886 of 96,260) | 44.90% (44,190 of 98,427) |
| [4](FIELD_EXAMPLES.md#4-candidates) | 9.28% (9,034 of 97,323) | 51.31% (48,545 of 94,619) | 0.00% (0 of 100,000) | 23.96% (22,204 of 92,688) | 66.22% (64,726 of 97,741) |
| [5](FIELD_EXAMPLES.md#5-candidates) | 13.67% (13,180 of 96,400) | 60.35% (52,791 of 87,476) | 0.00% (0 of 100,000) | 26.22% (23,972 of 91,441) | 78.33% (76,028 of 97,064) |
| [6](SIX_CANDIDATES.md#6-candidates) | 17.97% (17,151 of 95,466) | 64.42% (48,996 of 76,057) | 0.00% (0 of 100,000) | 28.55% (25,817 of 90,428) | 85.44% (82,502 of 96,559) |
| [7](ABOVE_SIX.md#7-candidates) | 21.68% (20,509 of 94,590) | 66.37% (41,193 of 62,062) | 0.00% (0 of 100,000) | 31.34% (28,014 of 89,383) | 89.50% (85,997 of 96,086) |
| [8](ABOVE_SIX.md#8-candidates) | 25.34% (23,727 of 93,634) | 67.56% (31,119 of 46,058) | 0.00% (0 of 100,000) | 33.77% (29,802 of 88,243) | 92.23% (88,384 of 95,828) |
| [9](ABOVE_SIX.md#9-candidates) | 28.80% (26,739 of 92,832) | 68.73% (21,404 of 31,143) | 0.00% (0 of 100,000) | 36.03% (31,431 of 87,231) | 94.13% (89,945 of 95,554) |
| [10](ABOVE_SIX.md#10-candidates) | 32.30% (29,687 of 91,913) | 69.40% (12,713 of 18,318) | 0.00% (0 of 100,000) | 38.34% (33,006 of 86,077) | 95.50% (90,937 of 95,222) |
<!-- /spatial:headline -->

- **RCV-IRV** can eliminate a candidate who would win every one-on-one contest. [Follow nine ballots through both rounds and see the full count](#a-small-example-of-center-squeeze).
- **STAR** misses less often than RCV-IRV at every size tested. [Most STAR misses](#why-the-methods-miss) occur in the runoff. In those runoffs about 60% of ballots give both finalists equal stars.
- **Ranked Robin** elects anyone who wins every one-on-one comparison. With odd voter counts, [the model guarantees such a candidate](#why-a-condorcet-winner-always-exists-here).
- **Plurality** has the highest miss rate at each size, from 45% to 96%. **Approval** at 3 stars or more ranges from 20% to 38%.
- **Ties for last place** stop the RCV-IRV count under our [tie policy](#full-counts). With ten candidates and 10,001 voters, only 182 of 10,000 trials stopped this way. RCV-IRV missed in 71% of the rest.

## The voter model

Picture a line from left to right, like a ruler.

- **Candidates** stand anywhere between −1 and 1. Every spot is equally likely.
- **Voters** also stand on the line, but most stand near the middle. Their positions follow a bell curve centered on 0. About two voters in three stand between −1 and 1.
- **Each voter likes nearer candidates more.** That gives every voter a ranking, nearest first.
- **Stars follow distance.** The nearest candidate gets 5 stars and the farthest gets 0. A candidate halfway between gets 2.5, which rounds to 3. Every voter uses the full 0–5 scale.

Here is one voter at 0.2, with Ann at −0.8, Ben at 0.1 and Cleo at 0.9.

| Candidate | Distance | Stars | Rank |
| --- | ---: | ---: | ---: |
| Ann | 1.0 | 0 | 3 |
| Ben | 0.1 | 5 | 1 |
| Cleo | 0.7 | 5 × (1.0 − 0.7) ÷ (1.0 − 0.1) = 1.67, rounded to **2** | 2 |

STAR uses the two highest star totals to select finalists. Each ballot then counts for the finalist it scores higher. Approval counts scores of 3 or more. RCV-IRV and Ranked Robin use the ranking. Plurality takes the nearest candidate. We use each voter’s distance ranking to identify the Condorcet winner.

**Equal stars can hide a preference in this model.** Two nearby candidates can round to the same number of stars. Their distances still give a strict order. When those candidates reach the STAR runoff, the ballot gives neither a vote. [Try a five-voter example](#when-equal-stars-hide-a-preference).

### The exact rules

These rules let anyone rebuild the same ballots. The code is in [the study module](src/study.rs).

1. Each election has its own random stream (`splitmix64-v1`), started from the seed plus the election number, as for every other model.
2. All positions are whole numbers of tiny steps of 2⁻³⁴. Only whole-number arithmetic is used, so every computer and every browser draws the same ballots.
3. Candidates are drawn first, in order A, B, C and so on. Each is uniform on [−1, 1). A position already taken is drawn again.
4. Each voter’s position is the sum of twelve uniform draws from [0, 1), minus 6. This is a classic approximation of a normal distribution with mean 0 and standard deviation 1. It never goes beyond ±6.
5. In these tiny steps, every voter coordinate is a multiple of four. Every candidate coordinate is one more than a multiple of four. The midpoint of two candidate coordinates is always odd, so a voter can never be exactly halfway between them.
6. Stars are 5 × (farthest − distance) ÷ (farthest − nearest), rounded to the nearest whole star. Halves round up.

### Why a Condorcet winner always exists here

Line up an odd number of voters from left to right. The voter in the middle is the **median voter**. Take the candidate nearest the median voter and any rival to the right. The median voter and everyone to their left prefer our candidate. That is more than half the voters. The same holds for rivals on the left. So the median voter’s favourite beats every rival one-on-one. This is the [median voter theorem](https://en.wikipedia.org/wiki/Median_voter_theorem).

All the studies on this page use odd numbers of voters. [The tests](tests/research.rs) check for a Condorcet winner and a Ranked Robin win across eight field sizes. With an even number of voters a head-to-head tie can leave the election without a strict Condorcet winner.

A line is the easiest map to reason about, but it can never test a majority cycle. On a two-issue map where voters form groups, cycles do occur, though rarely. [Voter models](MODELS.md) compares how often each model produces one and repeats this question with voters in groups.

## A small example of center squeeze

**How can B beat both rivals one-on-one and still go out first?** Nine voters choose among A on the left, B in the middle and C on the right. Two put B first. The other seven put B second. RCV-IRV eliminates B before any of those seven ballots can reach B. That’s [center squeeze](https://masiarek.github.io/star-voting-library/07_Concepts/topics/center_squeeze/index.html).

[BetterVoting · BV2317](https://bettervoting.com/322jt2/results) · [Full tabulation](docs/cases_tabulated/bv2317_322jt2_tabulated.txt)

<!-- squeeze-report -->

Each row groups identical ballots. The ranking lists candidates from favorite to last choice. The A, B and C columns show stars.

| Voters | Ranking | A | B | C |
| ---: | --- | ---: | ---: | ---: |
| 4 | A > B > C | 5 | 4 | 0 |
| 2 | B > A > C | 4 | 5 | 0 |
| 3 | C > B > A | 0 | 1 | 5 |
| **9** | **Total stars** | **28** | **29** | **15** |

<!-- squeeze-count -->

### Why does RCV-IRV elect A?

1. **Count first choices.** A has 4, B has 2 and C has 3. Nobody has the 5 votes needed to win. B has the fewest, so B goes out.
2. **Transfer B’s two ballots.** Both list A next. A now has 4 + 2 = 6 votes. C keeps 3. **A wins 6–3.** All nine ballots count in the final.

**Watch the three voters who put C first.** They prefer B to A, but their ballots stay with C as long as C is still running. By the time the final starts, B is already out.

### Why do Ranked Robin and STAR elect B?

**Ranked Robin** compares every pair. For each matchup, count which of the two candidates each voter prefers.

| Matchup | Who backs the winner? | Result |
| --- | --- | --- |
| B vs. A | B’s 2 voters plus all 3 who put C first | **B wins 5–4** |
| B vs. C | B’s 2 voters plus all 4 who put A first | **B wins 6–3** |
| A vs. C | A’s 4 voters plus both who put B first | **A wins 6–3** |

B wins twice, A once and C never. B is the [Condorcet winner](https://masiarek.github.io/star-voting-library/07_Concepts/topics/condorcet/index.html). The last row is the only matchup RCV-IRV reaches.

**STAR** adds the stars first. B earns 4 × 4 + 2 × 5 + 3 × 1 = **29 stars**. A earns **28** and C earns **15**. B and A advance. The three C voters give B just one star, but A gets zero. Each of those ballots counts for B in the runoff. **B wins 5–4**, with no equal scores between the finalists.

**Plurality** stops at the first choices, so A wins with 4. **Approval** at 3 stars or more gives A and B 6 approvals each and C 3. Election Search leaves that tie unresolved. The extra Approval comparison in the STAR report uses column order to break the tie for A.

### How often does this happen with nine voters?

[Try 10,000 elections with nine voters](SIMULATE.md?event=condorcet-miss&a=1&model=spatial&candidates=3&voters=9&trials=10000&seed=42#simulator) in the same [spatial model](#the-voter-model). RCV-IRV eliminated the Condorcet winner in **1,598 of 9,594 decided elections (16.66%)**. Ties for last place stopped the other 406 counts. The [larger study above](#the-answer-in-one-table) uses 101 voters.

[Download the nine ballots](reference/spatial-1102.json) from trial 1,102 or [compare another nine-voter example](EXAMPLES.md#same-rankings) where the transfers split and the final is 5–4.

To reproduce these ballots in Rust, run `cargo run --release -- simulate --model spatial --voters 9 --seed 42 --trial 1102`.

## Why the methods miss

**RCV-IRV.** A Condorcet winner would beat either opponent in a final pair. Every miss here occurs when that candidate has the fewest votes among the candidates still running and is eliminated.

<!-- spatial:why-irv -->
| Candidates | RCV-IRV misses | Winner out in round 1 | Winner out with three candidates left |
| ---: | ---: | ---: | ---: |
| 3 | 33,463 | 33,463 (100.00%) | 33,463 (100.00%) |
| 4 | 48,545 | 11,809 (24.33%) | 36,736 (75.67%) |
| 5 | 52,791 | 6,225 (11.79%) | 33,185 (62.86%) |
| 6 | 48,996 | 3,698 (7.55%) | 26,626 (54.34%) |
| 7 | 41,193 | 2,076 (5.04%) | 19,379 (47.04%) |
| 8 | 31,119 | 977 (3.14%) | 12,747 (40.96%) |
| 9 | 21,404 | 465 (2.17%) | 7,652 (35.75%) |
| 10 | 12,713 | 203 (1.60%) | 3,899 (30.67%) |
<!-- /spatial:why-irv -->

With three candidates, round 1 is also the round with three left. Both columns count the same eliminations. With four candidates, three misses in four happen when three candidates are left. With ten, 1.6% of misses occur in round 1, 30.7% with three candidates left and the rest in between.

**STAR.** STAR can miss in two ways. Either the Condorcet winner is not among the two candidates with the most stars, or it reaches the runoff and loses. A runoff can also tie, and then STAR’s own tiebreak steps decide it.

<!-- spatial:why-star -->
| Candidates | STAR misses | Winner not a finalist | Winner lost the runoff | Lost only on a tiebreak | Equal-star ballots in those runoffs | In all runoffs |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 3,986 | 0 | 3,986 | 785 | 58.86% | 8.99% |
| 4 | 9,034 | 3,007 | 6,027 | 1,054 | 56.04% | 15.87% |
| 5 | 13,180 | 4,803 | 8,377 | 1,229 | 57.91% | 21.93% |
| 6 | 17,151 | 6,315 | 10,836 | 1,500 | 58.61% | 27.01% |
| 7 | 20,509 | 7,675 | 12,834 | 1,560 | 60.15% | 31.41% |
| 8 | 23,727 | 9,029 | 14,698 | 1,668 | 60.90% | 35.58% |
| 9 | 26,739 | 10,535 | 16,204 | 1,881 | 61.70% | 39.09% |
| 10 | 29,687 | 11,845 | 17,842 | 2,004 | 61.95% | 41.98% |
<!-- /spatial:why-star -->

In all 3,986 three-candidate misses, the Condorcet winner reached STAR’s runoff. Ballots giving both finalists **the same stars** accounted for 59% of ballots in those lost runoffs, compared with 9% across all decided runoffs. Of those 3,986 losses, 785 came after a tied runoff. The tiebreak column is part of the runoff losses.

With ten candidates, the corresponding shares were 62% and 42%. The Condorcet winner also missed the top two in 11,845 of STAR’s 29,687 misses.

### When equal stars hide a preference

[Run the five-voter simulation and open Trial 14](SIMULATE.md?event=condorcet-miss&a=0&model=spatial&candidates=3&voters=5&trials=100&seed=42#simulator). The model produces two groups of voters.

| Voters | A stars | B stars | C stars | Ranking by distance |
| ---: | ---: | ---: | ---: | --- |
| 3 | 5 | 0 | 5 | C > A > B |
| 2 | 1 | 5 | 0 | B > A > C |

**By distance, C beats A and B, each by 3–2.** All three C supporters put C first. But each gives A and C five stars after rounding.

**STAR elects A.** A has 17 stars, C has 15 and B has 10. In the A–C runoff the three equal scores give neither finalist a vote. The other two voters give A one star and C zero. A wins 2–0 with three equal scores.

The ranking tells us something that the rounded scores alone cannot reveal. On an actual STAR ballot, equal scores may also express genuine indifference.

## Full counts

The links in the first column open examples with that many candidates. [Compare STAR and RCV-IRV on the same decided elections](BEST.md?candidates=3&voters=101&model=spatial#benchmark). Here each method has its own denominator.

Every rate with its numerator, denominator, 95% [Wilson interval](LEARN.md#more-elections-smaller-error) and the elections left out. “Tie unresolved” means the method’s own tiebreak steps could not settle a tie. Election Search reports these and never draws lots.

<!-- spatial:full -->
| Candidates | Method | Missed | Eligible | Rate | 95% interval | Left out |
| ---: | --- | ---: | ---: | ---: | --- | --- |
| [3](FIELD_EXAMPLES.md#3-candidates) | STAR | 3,986 | 99,196 | 4.02% | 3.90% to 4.14% | 804 tie unresolved |
| [3](FIELD_EXAMPLES.md#3-candidates) | RCV-IRV | 33,463 | 98,703 | 33.90% | 33.61% to 34.20% | 1,297 tie unresolved |
| [3](FIELD_EXAMPLES.md#3-candidates) | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| [3](FIELD_EXAMPLES.md#3-candidates) | Approval | 18,886 | 96,260 | 19.62% | 19.37% to 19.87% | 3,740 tie unresolved |
| [3](FIELD_EXAMPLES.md#3-candidates) | Plurality | 44,190 | 98,427 | 44.90% | 44.59% to 45.21% | 1,573 tie unresolved |
| [4](FIELD_EXAMPLES.md#4-candidates) | STAR | 9,034 | 97,323 | 9.28% | 9.10% to 9.47% | 2,677 tie unresolved |
| [4](FIELD_EXAMPLES.md#4-candidates) | RCV-IRV | 48,545 | 94,619 | 51.31% | 50.99% to 51.62% | 5,381 tie unresolved |
| [4](FIELD_EXAMPLES.md#4-candidates) | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| [4](FIELD_EXAMPLES.md#4-candidates) | Approval | 22,204 | 92,688 | 23.96% | 23.68% to 24.23% | 7,312 tie unresolved |
| [4](FIELD_EXAMPLES.md#4-candidates) | Plurality | 64,726 | 97,741 | 66.22% | 65.92% to 66.52% | 2,259 tie unresolved |
| [5](FIELD_EXAMPLES.md#5-candidates) | STAR | 13,180 | 96,400 | 13.67% | 13.46% to 13.89% | 3,600 tie unresolved |
| [5](FIELD_EXAMPLES.md#5-candidates) | RCV-IRV | 52,791 | 87,476 | 60.35% | 60.02% to 60.67% | 12,524 tie unresolved |
| [5](FIELD_EXAMPLES.md#5-candidates) | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| [5](FIELD_EXAMPLES.md#5-candidates) | Approval | 23,972 | 91,441 | 26.22% | 25.93% to 26.50% | 8,559 tie unresolved |
| [5](FIELD_EXAMPLES.md#5-candidates) | Plurality | 76,028 | 97,064 | 78.33% | 78.07% to 78.59% | 2,936 tie unresolved |
| [6](SIX_CANDIDATES.md#6-candidates) | STAR | 17,151 | 95,466 | 17.97% | 17.72% to 18.21% | 4,534 tie unresolved |
| [6](SIX_CANDIDATES.md#6-candidates) | RCV-IRV | 48,996 | 76,057 | 64.42% | 64.08% to 64.76% | 23,943 tie unresolved |
| [6](SIX_CANDIDATES.md#6-candidates) | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| [6](SIX_CANDIDATES.md#6-candidates) | Approval | 25,817 | 90,428 | 28.55% | 28.26% to 28.85% | 9,572 tie unresolved |
| [6](SIX_CANDIDATES.md#6-candidates) | Plurality | 82,502 | 96,559 | 85.44% | 85.22% to 85.66% | 3,441 tie unresolved |
| [7](ABOVE_SIX.md#7-candidates) | STAR | 20,509 | 94,590 | 21.68% | 21.42% to 21.95% | 5,410 tie unresolved |
| [7](ABOVE_SIX.md#7-candidates) | RCV-IRV | 41,193 | 62,062 | 66.37% | 66.00% to 66.74% | 37,938 tie unresolved |
| [7](ABOVE_SIX.md#7-candidates) | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| [7](ABOVE_SIX.md#7-candidates) | Approval | 28,014 | 89,383 | 31.34% | 31.04% to 31.65% | 10,617 tie unresolved |
| [7](ABOVE_SIX.md#7-candidates) | Plurality | 85,997 | 96,086 | 89.50% | 89.30% to 89.69% | 3,914 tie unresolved |
| [8](ABOVE_SIX.md#8-candidates) | STAR | 23,727 | 93,634 | 25.34% | 25.06% to 25.62% | 6,366 tie unresolved |
| [8](ABOVE_SIX.md#8-candidates) | RCV-IRV | 31,119 | 46,058 | 67.56% | 67.14% to 67.99% | 53,942 tie unresolved |
| [8](ABOVE_SIX.md#8-candidates) | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| [8](ABOVE_SIX.md#8-candidates) | Approval | 29,802 | 88,243 | 33.77% | 33.46% to 34.09% | 11,757 tie unresolved |
| [8](ABOVE_SIX.md#8-candidates) | Plurality | 88,384 | 95,828 | 92.23% | 92.06% to 92.40% | 4,172 tie unresolved |
| [9](ABOVE_SIX.md#9-candidates) | STAR | 26,739 | 92,832 | 28.80% | 28.51% to 29.10% | 7,168 tie unresolved |
| [9](ABOVE_SIX.md#9-candidates) | RCV-IRV | 21,404 | 31,143 | 68.73% | 68.21% to 69.24% | 68,857 tie unresolved |
| [9](ABOVE_SIX.md#9-candidates) | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| [9](ABOVE_SIX.md#9-candidates) | Approval | 31,431 | 87,231 | 36.03% | 35.71% to 36.35% | 12,769 tie unresolved |
| [9](ABOVE_SIX.md#9-candidates) | Plurality | 89,945 | 95,554 | 94.13% | 93.98% to 94.28% | 4,446 tie unresolved |
| [10](ABOVE_SIX.md#10-candidates) | STAR | 29,687 | 91,913 | 32.30% | 32.00% to 32.60% | 8,087 tie unresolved |
| [10](ABOVE_SIX.md#10-candidates) | RCV-IRV | 12,713 | 18,318 | 69.40% | 68.73% to 70.06% | 81,682 tie unresolved |
| [10](ABOVE_SIX.md#10-candidates) | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| [10](ABOVE_SIX.md#10-candidates) | Approval | 33,006 | 86,077 | 38.34% | 38.02% to 38.67% | 13,923 tie unresolved |
| [10](ABOVE_SIX.md#10-candidates) | Plurality | 90,937 | 95,222 | 95.50% | 95.37% to 95.63% | 4,778 tie unresolved |
<!-- /spatial:full -->

## Does the number of voters matter?

With 101 voters and many candidates, first-choice counts are small. Two candidates often tie for last place. RCV-IRV cannot choose whom to eliminate without drawing lots, so Election Search stops and leaves the election out. With ten candidates that happens in 81,682 of 100,000 elections.

Could the 18,318 elections that remain be unusual? More voters make such ties rare, so we ran RCV-IRV again with 1,001 and 10,001 voters. The rates are similar across these three electorate sizes. Changing the number of voters also changes the sample, so this comparison cannot tell us how the excluded elections would have ended. With ten candidates it is 69.4% with 101 voters, 70.7% with 1,001 and 71.1% with 10,001, where only 182 of 10,000 elections are left out. The 10,001-voter runs use 10,000 elections each, so their intervals are wider.

<!-- spatial:irv-voters -->
| Candidates | Voters | Missed | Eligible | Rate | 95% interval | Left out |
| ---: | ---: | ---: | ---: | ---: | --- | --- |
| 3 | 101 | 33,463 | 98,703 | 33.90% | 33.61% to 34.20% | 1,297 tie unresolved of 100,000 |
| 3 | 1,001 | 37,350 | 99,842 | 37.41% | 37.11% to 37.71% | 158 tie unresolved of 100,000 |
| 3 | 10,001 | 3,805 | 9,997 | 38.06% | 37.11% to 39.02% | 3 tie unresolved of 10,000 |
| 4 | 101 | 48,545 | 94,619 | 51.31% | 50.99% to 51.62% | 5,381 tie unresolved of 100,000 |
| 4 | 1,001 | 55,743 | 99,366 | 56.10% | 55.79% to 56.41% | 634 tie unresolved of 100,000 |
| 4 | 10,001 | 5,732 | 9,994 | 57.35% | 56.38% to 58.32% | 6 tie unresolved of 10,000 |
| 5 | 101 | 52,791 | 87,476 | 60.35% | 60.02% to 60.67% | 12,524 tie unresolved of 100,000 |
| 5 | 1,001 | 63,918 | 98,496 | 64.89% | 64.60% to 65.19% | 1,504 tie unresolved of 100,000 |
| 5 | 10,001 | 6,620 | 9,985 | 66.30% | 65.37% to 67.22% | 15 tie unresolved of 10,000 |
| 6 | 101 | 48,996 | 76,057 | 64.42% | 64.08% to 64.76% | 23,943 tie unresolved of 100,000 |
| 6 | 1,001 | 66,391 | 96,944 | 68.48% | 68.19% to 68.78% | 3,056 tie unresolved of 100,000 |
| 6 | 10,001 | 6,898 | 9,963 | 69.24% | 68.32% to 70.13% | 37 tie unresolved of 10,000 |
| 7 | 101 | 41,193 | 62,062 | 66.37% | 66.00% to 66.74% | 37,938 tie unresolved of 100,000 |
| 7 | 1,001 | 66,077 | 94,772 | 69.72% | 69.43% to 70.01% | 5,228 tie unresolved of 100,000 |
| 7 | 10,001 | 6,974 | 9,940 | 70.16% | 69.25% to 71.05% | 60 tie unresolved of 10,000 |
| 8 | 101 | 31,119 | 46,058 | 67.56% | 67.14% to 67.99% | 53,942 tie unresolved of 100,000 |
| 8 | 1,001 | 64,526 | 91,911 | 70.20% | 69.91% to 70.50% | 8,089 tie unresolved of 100,000 |
| 8 | 10,001 | 6,991 | 9,924 | 70.45% | 69.54% to 71.34% | 76 tie unresolved of 10,000 |
| 9 | 101 | 21,404 | 31,143 | 68.73% | 68.21% to 69.24% | 68,857 tie unresolved of 100,000 |
| 9 | 1,001 | 62,306 | 88,308 | 70.56% | 70.25% to 70.86% | 11,692 tie unresolved of 100,000 |
| 9 | 10,001 | 6,975 | 9,852 | 70.80% | 69.89% to 71.69% | 148 tie unresolved of 10,000 |
| 10 | 101 | 12,713 | 18,318 | 69.40% | 68.73% to 70.06% | 81,682 tie unresolved of 100,000 |
| 10 | 1,001 | 59,321 | 83,952 | 70.66% | 70.35% to 70.97% | 16,048 tie unresolved of 100,000 |
| 10 | 10,001 | 6,981 | 9,818 | 71.10% | 70.20% to 71.99% | 182 tie unresolved of 10,000 |
<!-- /spatial:irv-voters -->

With 1,001 voters and 100,000 elections at each size, the methods keep the same order by miss rate. STAR’s and Approval’s rates fall somewhat with more voters, STAR’s from 32.3% to 26.6% with ten candidates, but STAR still misses about one Condorcet winner in four.

<!-- spatial:voters-1001 -->
| Candidates | STAR | RCV-IRV | Ranked Robin | Approval | Plurality |
| ---: | ---: | ---: | ---: | ---: | ---: |
| [3](FIELD_EXAMPLES.md#3-candidates) | 3.07% (3,066 of 99,900) | 37.41% (37,350 of 99,842) | 0.00% (0 of 100,000) | 19.24% (19,163 of 99,601) | 48.96% (48,900 of 99,883) |
| [4](FIELD_EXAMPLES.md#4-candidates) | 7.65% (7,628 of 99,669) | 56.10% (55,743 of 99,366) | 0.00% (0 of 100,000) | 22.19% (22,015 of 99,190) | 70.46% (70,292 of 99,767) |
| [5](FIELD_EXAMPLES.md#5-candidates) | 11.47% (11,416 of 99,555) | 64.89% (63,918 of 98,496) | 0.00% (0 of 100,000) | 22.96% (22,745 of 99,066) | 82.06% (81,799 of 99,676) |
| [6](SIX_CANDIDATES.md#6-candidates) | 14.89% (14,808 of 99,442) | 68.48% (66,391 of 96,944) | 0.00% (0 of 100,000) | 23.47% (23,216 of 98,938) | 88.42% (88,091 of 99,629) |
| [7](ABOVE_SIX.md#7-candidates) | 18.14% (18,010 of 99,281) | 69.72% (66,077 of 94,772) | 0.00% (0 of 100,000) | 24.66% (24,339 of 98,705) | 92.15% (91,742 of 99,556) |
| [8](ABOVE_SIX.md#8-candidates) | 21.13% (20,944 of 99,099) | 70.20% (64,526 of 91,911) | 0.00% (0 of 100,000) | 25.43% (25,067 of 98,558) | 94.62% (94,151 of 99,505) |
| [9](ABOVE_SIX.md#9-candidates) | 23.97% (23,729 of 99,010) | 70.56% (62,306 of 88,308) | 0.00% (0 of 100,000) | 26.32% (25,874 of 98,302) | 96.18% (95,638 of 99,433) |
| [10](ABOVE_SIX.md#10-candidates) | 26.56% (26,249 of 98,847) | 70.66% (59,321 of 83,952) | 0.00% (0 of 100,000) | 26.85% (26,348 of 98,136) | 97.33% (96,754 of 99,411) |
<!-- /spatial:voters-1001 -->

## Compared with uniform voters

For comparison, each voter draws distinct whole-star scores from 0 to 5 at random. Every complete ranking is equally likely, an assumption called [impartial culture](LEARN.md#a-model-is-an-assumption). We again use 101 voters and 100,000 elections at each size. Six candidates exhaust the six star levels, so this comparison ends there.

- Under uniform rankings, **no Condorcet winner** exists in 8.7% of elections with three candidates and 31.1% with six. Every spatial trial here has one.
- Among eligible elections under uniform rankings, STAR misses 1.1% to 1.6% and RCV-IRV 3.3% to 11.6%.
- Approval at 3 stars misses 25.7% to 28.8% under uniform rankings and 19.6% to 28.5% on the line for these same field sizes. Plurality misses less often under uniform rankings.

The two models give different estimates for the same rules. Deciding which model better fits a particular electorate would require evidence about those voters.

<!-- spatial:uniform -->
| Candidates | STAR | RCV-IRV | Ranked Robin | Approval | Plurality |
| ---: | ---: | ---: | ---: | ---: | ---: |
| [3](FIELD_EXAMPLES.md#3-candidates) | 1.39% (1,270 of 91,267) | 3.31% (2,825 of 85,324) | 0.00% (0 of 91,267) | 25.71% (21,788 of 84,748) | 20.20% (17,140 of 84,835) |
| [4](FIELD_EXAMPLES.md#4-candidates) | 1.56% (1,286 of 82,641) | 6.43% (4,395 of 68,316) | 0.00% (0 of 82,643) | 27.59% (20,908 of 75,774) | 30.74% (23,170 of 75,363) |
| [5](FIELD_EXAMPLES.md#5-candidates) | 1.29% (972 of 75,150) | 9.17% (4,725 of 51,526) | 0.00% (0 of 75,151) | 28.18% (19,263 of 68,359) | 38.91% (26,042 of 66,935) |
| [6](SIX_CANDIDATES.md#6-candidates) | 1.09% (754 of 68,891) | 11.55% (4,310 of 37,325) | 0.00% (0 of 68,897) | 28.82% (17,986 of 62,416) | 44.55% (26,840 of 60,242) |
<!-- /spatial:uniform -->

The next table counts elections without a Condorcet winner among the 100,000 trials at each size.

<!-- spatial:cycles -->
| Candidates | Elections with no Condorcet winner |
| ---: | ---: |
| 3 | 8,733 of 100,000 (8.73%) |
| 4 | 17,357 of 100,000 (17.36%) |
| 5 | 24,849 of 100,000 (24.85%) |
| 6 | 31,103 of 100,000 (31.10%) |
<!-- /spatial:cycles -->

## What this shows and what it does not

- **A model is an assumption.** These rates describe synthetic voters. Parties, campaigns and additional issues could change the results.
- **One dimension.** With strict distance rankings and an odd number of voters on a line, a Condorcet winner always exists. With two or more issues it may not, and the median voter theorem no longer applies.
- **The spread of candidates matters.** Here candidates are spread evenly between −1 and 1 while most voters sit near the middle. Other choices would move the numbers.
- **Honest, full-scale ballots.** Every voter gives 5 stars to the nearest candidate and 0 to the farthest, with straight-line steps in between. Real voters may exaggerate, give only 0s and 5s, or leave part of the scale unused. Approval counts the candidates in the nearer half of each voter’s range.
- **Score precision.** A finer scale could separate some equal scores. We did not test how it would change the finalists or the miss rate.
- **Missing the Condorcet winner is one criterion.** A miss can still elect a close neighbour on the line. How far each winner stands from the median voter would be a natural next measure.
- **No lots.** When a method’s own tiebreak steps fail, the election leaves that method’s denominator. Each method’s denominator is stated.

## Repeat it

In the browser simulator, choose **Voters on a line** under **Ballots**. [Try three candidates](SIMULATE.md?event=condorcet-miss&a=1&model=spatial&candidates=3&voters=101&trials=1000&seed=42#simulator), then change **Candidates** to 10.

The release client produced the frequency tables in [the study data](reference/spatial.json). [The study script](tools/spatial.py) reruns every cell and rewrites the tables. The [Rust example](examples/spatial.rs) recounts the same elections to find out why each miss happened.

```sh
cargo build --release --locked --bin election-search --example spatial
cargo run --release -- simulate --model spatial --voters 5 --trial 14
python3 -B tools/spatial.py            # every cell, several minutes
python3 -B tools/spatial.py --check    # three quick cells and the tables
cargo run --release -- simulate --model spatial --candidates 10 --voters 101 --trials 100000 --event condorcet-miss --method rcv-irv --examples 0
```
