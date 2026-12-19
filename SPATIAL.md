# Voters on a line: who misses the Condorcet winner?

This page answers the project’s [lead research question](LEARN.md#research-questions-worth-asking). Voters and candidates stand on a left–right line, and every voter prefers nearer candidates. How often does each method fail to elect the candidate who beats every rival one-on-one? And does that change as the field grows from 3 to 10 candidates?

We compare five methods: [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html), [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) and [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html). The hypothesis was that RCV-IRV’s failure rate rises with the number of candidates, through [center squeeze](https://en.wikipedia.org/wiki/Center_squeeze), while STAR and Ranked Robin stay close to zero.

## The answer in one table

**The hypothesis was half right.** RCV-IRV misses the Condorcet winner more and more often as the field grows: in 34% of elections with three candidates and in 69% with ten. Ranked Robin never misses. But STAR does not stay near zero. It misses in 4% of elections with three candidates and in 32% with ten.

Each cell gives the share of eligible elections where the method missed the Condorcet winner, then the count. Each row uses 100,000 elections with 101 voters and seed 42. All five methods count the same 100,000 electorates.

<!-- spatial:headline -->
| Candidates | STAR | RCV-IRV | Ranked Robin | Approval | Plurality |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 4.02% (3,986 of 99,196) | 33.90% (33,463 of 98,703) | 0.00% (0 of 100,000) | 19.62% (18,886 of 96,260) | 44.90% (44,190 of 98,427) |
| 4 | 9.28% (9,034 of 97,323) | 51.31% (48,545 of 94,619) | 0.00% (0 of 100,000) | 23.96% (22,204 of 92,688) | 66.22% (64,726 of 97,741) |
| 5 | 13.67% (13,180 of 96,400) | 60.35% (52,791 of 87,476) | 0.00% (0 of 100,000) | 26.22% (23,972 of 91,441) | 78.33% (76,028 of 97,064) |
| 6 | 17.97% (17,151 of 95,466) | 64.42% (48,996 of 76,057) | 0.00% (0 of 100,000) | 28.55% (25,817 of 90,428) | 85.44% (82,502 of 96,559) |
| 8 | 25.34% (23,727 of 93,634) | 67.56% (31,119 of 46,058) | 0.00% (0 of 100,000) | 33.77% (29,802 of 88,243) | 92.23% (88,384 of 95,828) |
| 10 | 32.30% (29,687 of 91,913) | 69.40% (12,713 of 18,318) | 0.00% (0 of 100,000) | 38.34% (33,006 of 86,077) | 95.50% (90,937 of 95,222) |
<!-- /spatial:headline -->

- **RCV-IRV** misses a third of the time even with three candidates. With eight or more it misses about two times in three. The cause is [center squeeze](#a-small-example-of-center-squeeze).
- **STAR** misses far less often than RCV-IRV at every size, but its rate climbs steadily: 4.0%, 9.3%, 13.7%, 18.0%, 25.3% and 32.3%. [Most of its misses](#why-the-methods-miss) are lost runoffs, and in those runoffs about 60% of ballots give both finalists equal stars.
- **Ranked Robin** misses 0 of 100,000 at every size, as the [median voter theorem](#why-a-condorcet-winner-always-exists-here) requires.
- **Plurality** is worst, from 45% to 96%. **Approval** at 3 stars or more misses from 20% to 38%.
- **Read RCV-IRV’s denominators with care.** With 101 voters, ties for last place often stop its count. With ten candidates only 18,318 of 100,000 elections are eligible. [Larger electorates](#does-the-number-of-voters-matter) confirm the rate: 71% with 10,001 voters, where only 182 of 10,000 elections are left out.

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

Each method reads the ballot it needs from the same voter. STAR adds up the stars. Approval counts 3 stars or more. RCV-IRV and Ranked Robin use the ranking. Plurality takes the nearest candidate. The Condorcet winner is found from the rankings, so it reflects what voters really prefer.

**Equal stars do not mean equal preference.** With many candidates, a voter often gives two of them the same stars. The voter still ranks the nearer one first. STAR’s runoff sees only the stars, so such a ballot counts as “no preference” between those two. This matters for the results below.

### The exact rules

These rules let anyone rebuild the same ballots. The code is in [the study module](src/study.rs).

1. Each election has its own random stream (`splitmix64-v1`), started from the seed plus the election number, as for every other model.
2. All positions are whole numbers of tiny steps of 2⁻³⁴. Only whole-number arithmetic is used, so every computer and every browser draws the same ballots.
3. Candidates are drawn first, in order A, B, C and so on. Each is uniform on [−1, 1). A position already taken is drawn again.
4. Each voter’s position is the sum of twelve uniform draws from [0, 1), minus 6. This is a classic approximation of a normal distribution with mean 0 and standard deviation 1. It never goes beyond ±6.
5. Candidates sit an odd number of steps from every voter. So no voter is ever exactly halfway between two candidates, and the ranking never ties.
6. Stars are 5 × (farthest − distance) ÷ (farthest − nearest), rounded to the nearest whole star. Halves round up.

### Why a Condorcet winner always exists here

With an odd number of voters there is always a **median voter**: as many voters stand to their left as to their right. Take the candidate nearest the median voter and any rival to the right. The median voter and everyone to their left prefer our candidate. That is more than half the voters. The same holds for rivals on the left. So the median voter’s favourite beats every rival one-on-one. This is the [median voter theorem](https://en.wikipedia.org/wiki/Median_voter_theorem).

So no election leaves the denominator for lack of a Condorcet winner. Ranked Robin always elects that winner, because it is built to. [The tests](tests/research.rs) check both facts for 3 to 10 candidates. With an even number of voters, two candidates can tie one-on-one, but the tests confirm that voting cycles never occur on a line.

## A small example of center squeeze

Nine voters, three candidates. On the line, A stands on the left, B in the middle and C on the right.

| Voters | A | B | C | Ranking |
| ---: | ---: | ---: | ---: | --- |
| 4 | 5 | 4 | 0 | A > B > C |
| 2 | 4 | 5 | 0 | B > A > C |
| 3 | 0 | 1 | 5 | C > B > A |
| **Total stars** | **28** | **29** | **15** | |

- **B is the Condorcet winner.** B beats A 5–4 and beats C 6–3.
- **RCV-IRV elects A.** First choices are A 4, B 2 and C 3. B has the fewest and is eliminated first. B’s two ballots move to A, who wins 6–3.
- **STAR elects B.** B (29 stars) and A (28) reach the runoff. Five voters score B higher and four score A higher.
- **Plurality elects A** with 4 first choices. **Approval** at 3 stars ties A and B on 6, so it is left unresolved.

The middle candidate is everyone’s first or second choice, yet has the fewest first choices. That is center squeeze. Reproduce it with `cargo run --release -- simulate --model spatial --voters 9 --trial 1102`.

## Why the methods miss

**RCV-IRV.** A Condorcet winner beats every rival one-on-one, so it cannot lose the final round. Every RCV-IRV miss is therefore an elimination: too few voters ranked the winner first while other candidates were still in the race.

<!-- spatial:why-irv -->
| Candidates | RCV-IRV misses | Winner out in round 1 | Winner out with three candidates left |
| ---: | ---: | ---: | ---: |
| 3 | 33,463 | 33,463 (100.00%) | 33,463 (100.00%) |
| 4 | 48,545 | 11,809 (24.33%) | 36,736 (75.67%) |
| 5 | 52,791 | 6,225 (11.79%) | 33,185 (62.86%) |
| 6 | 48,996 | 3,698 (7.55%) | 26,626 (54.34%) |
| 8 | 31,119 | 977 (3.14%) | 12,747 (40.96%) |
| 10 | 12,713 | 203 (1.60%) | 3,899 (30.67%) |
<!-- /spatial:why-irv -->

With three candidates every miss is the textbook squeeze in round 1. With more candidates the winner usually survives the first round and goes out in a later one. With four candidates three misses in four happen when three candidates are left. With ten, the winner goes out at every stage: 1.6% of misses in round 1, 30.7% with three left and the rest in between.

**STAR.** STAR can miss in two ways. Either the Condorcet winner is not among the two candidates with the most stars, or it reaches the runoff and loses. A runoff can also tie, and then STAR’s own tiebreak steps decide it.

<!-- spatial:why-star -->
| Candidates | STAR misses | Winner not a finalist | Winner lost the runoff | Lost only on a tiebreak | Equal-star ballots in those runoffs | In all runoffs |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 3,986 | 0 | 3,986 | 785 | 58.86% | 8.99% |
| 4 | 9,034 | 3,007 | 6,027 | 1,054 | 56.04% | 15.87% |
| 5 | 13,180 | 4,803 | 8,377 | 1,229 | 57.91% | 21.93% |
| 6 | 17,151 | 6,315 | 10,836 | 1,500 | 58.61% | 27.01% |
| 8 | 23,727 | 9,029 | 14,698 | 1,668 | 60.90% | 35.58% |
| 10 | 29,687 | 11,845 | 17,842 | 2,004 | 61.95% | 41.98% |
<!-- /spatial:why-star -->

With three candidates the Condorcet winner always reaches STAR’s runoff. It loses when many ballots give both finalists **the same stars**: 59% of ballots in those runoffs, against 9% in a typical one. A ballot with equal stars counts as no preference. The runoff is then decided by the voters who do see a difference, and their verdict can differ from the whole electorate’s. The rankings show that a majority preferred the Condorcet winner.

With more candidates both problems grow. Neighbours on a crowded line often share a star level, so equal-star ballots become common. With ten candidates they make up 42% of an ordinary runoff and 62% of a lost one. The Condorcet winner also misses the top two more often: 11,845 of STAR’s 29,687 misses with ten candidates.

This points to the ballot more than to the runoff rule. Six star levels cannot show every preference when ten candidates crowd one line. Ranked Robin reads full rankings, which never tie in this model. This study does not test a finer star scale.

## Full counts

Every rate with its numerator, denominator, 95% [Wilson interval](LEARN.md#more-elections-smaller-error) and the elections left out. “Tie unresolved” means the method’s own tiebreak steps could not settle a tie. Election Search reports these and never draws lots.

<!-- spatial:full -->
| Candidates | Method | Missed | Eligible | Rate | 95% interval | Left out |
| ---: | --- | ---: | ---: | ---: | --- | --- |
| 3 | STAR | 3,986 | 99,196 | 4.02% | 3.90% to 4.14% | 804 tie unresolved |
| 3 | RCV-IRV | 33,463 | 98,703 | 33.90% | 33.61% to 34.20% | 1,297 tie unresolved |
| 3 | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| 3 | Approval | 18,886 | 96,260 | 19.62% | 19.37% to 19.87% | 3,740 tie unresolved |
| 3 | Plurality | 44,190 | 98,427 | 44.90% | 44.59% to 45.21% | 1,573 tie unresolved |
| 4 | STAR | 9,034 | 97,323 | 9.28% | 9.10% to 9.47% | 2,677 tie unresolved |
| 4 | RCV-IRV | 48,545 | 94,619 | 51.31% | 50.99% to 51.62% | 5,381 tie unresolved |
| 4 | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| 4 | Approval | 22,204 | 92,688 | 23.96% | 23.68% to 24.23% | 7,312 tie unresolved |
| 4 | Plurality | 64,726 | 97,741 | 66.22% | 65.92% to 66.52% | 2,259 tie unresolved |
| 5 | STAR | 13,180 | 96,400 | 13.67% | 13.46% to 13.89% | 3,600 tie unresolved |
| 5 | RCV-IRV | 52,791 | 87,476 | 60.35% | 60.02% to 60.67% | 12,524 tie unresolved |
| 5 | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| 5 | Approval | 23,972 | 91,441 | 26.22% | 25.93% to 26.50% | 8,559 tie unresolved |
| 5 | Plurality | 76,028 | 97,064 | 78.33% | 78.07% to 78.59% | 2,936 tie unresolved |
| 6 | STAR | 17,151 | 95,466 | 17.97% | 17.72% to 18.21% | 4,534 tie unresolved |
| 6 | RCV-IRV | 48,996 | 76,057 | 64.42% | 64.08% to 64.76% | 23,943 tie unresolved |
| 6 | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| 6 | Approval | 25,817 | 90,428 | 28.55% | 28.26% to 28.85% | 9,572 tie unresolved |
| 6 | Plurality | 82,502 | 96,559 | 85.44% | 85.22% to 85.66% | 3,441 tie unresolved |
| 8 | STAR | 23,727 | 93,634 | 25.34% | 25.06% to 25.62% | 6,366 tie unresolved |
| 8 | RCV-IRV | 31,119 | 46,058 | 67.56% | 67.14% to 67.99% | 53,942 tie unresolved |
| 8 | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| 8 | Approval | 29,802 | 88,243 | 33.77% | 33.46% to 34.09% | 11,757 tie unresolved |
| 8 | Plurality | 88,384 | 95,828 | 92.23% | 92.06% to 92.40% | 4,172 tie unresolved |
| 10 | STAR | 29,687 | 91,913 | 32.30% | 32.00% to 32.60% | 8,087 tie unresolved |
| 10 | RCV-IRV | 12,713 | 18,318 | 69.40% | 68.73% to 70.06% | 81,682 tie unresolved |
| 10 | Ranked Robin | 0 | 100,000 | 0.00% | 0.00% to 0.004% | none |
| 10 | Approval | 33,006 | 86,077 | 38.34% | 38.02% to 38.67% | 13,923 tie unresolved |
| 10 | Plurality | 90,937 | 95,222 | 95.50% | 95.37% to 95.63% | 4,778 tie unresolved |
<!-- /spatial:full -->

## Does the number of voters matter?

With 101 voters and many candidates, first-choice counts are small. Two candidates often tie for last place. RCV-IRV cannot choose whom to eliminate without drawing lots, so Election Search stops and leaves the election out. With ten candidates that happens in 81,682 of 100,000 elections.

Could the 18,318 elections that remain be unusual? More voters make such ties rare, so we ran RCV-IRV again with 1,001 and 10,001 voters. The rate barely moves. With ten candidates it is 69.4% with 101 voters, 70.7% with 1,001 and 71.1% with 10,001, where only 182 of 10,000 elections are left out. The 10,001-voter runs use 10,000 elections each, so their intervals are wider.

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
| 8 | 101 | 31,119 | 46,058 | 67.56% | 67.14% to 67.99% | 53,942 tie unresolved of 100,000 |
| 8 | 1,001 | 64,526 | 91,911 | 70.20% | 69.91% to 70.50% | 8,089 tie unresolved of 100,000 |
| 8 | 10,001 | 6,991 | 9,924 | 70.45% | 69.54% to 71.34% | 76 tie unresolved of 10,000 |
| 10 | 101 | 12,713 | 18,318 | 69.40% | 68.73% to 70.06% | 81,682 tie unresolved of 100,000 |
| 10 | 1,001 | 59,321 | 83,952 | 70.66% | 70.35% to 70.97% | 16,048 tie unresolved of 100,000 |
| 10 | 10,001 | 6,981 | 9,818 | 71.10% | 70.20% to 71.99% | 182 tie unresolved of 10,000 |
<!-- /spatial:irv-voters -->

All five methods with 1,001 voters and 100,000 elections at each size show the same order. STAR’s and Approval’s rates fall somewhat with more voters, STAR’s from 32.3% to 26.6% with ten candidates, but STAR still misses about one Condorcet winner in four.

<!-- spatial:voters-1001 -->
| Candidates | STAR | RCV-IRV | Ranked Robin | Approval | Plurality |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 3.07% (3,066 of 99,900) | 37.41% (37,350 of 99,842) | 0.00% (0 of 100,000) | 19.24% (19,163 of 99,601) | 48.96% (48,900 of 99,883) |
| 4 | 7.65% (7,628 of 99,669) | 56.10% (55,743 of 99,366) | 0.00% (0 of 100,000) | 22.19% (22,015 of 99,190) | 70.46% (70,292 of 99,767) |
| 5 | 11.47% (11,416 of 99,555) | 64.89% (63,918 of 98,496) | 0.00% (0 of 100,000) | 22.96% (22,745 of 99,066) | 82.06% (81,799 of 99,676) |
| 6 | 14.89% (14,808 of 99,442) | 68.48% (66,391 of 96,944) | 0.00% (0 of 100,000) | 23.47% (23,216 of 98,938) | 88.42% (88,091 of 99,629) |
| 8 | 21.13% (20,944 of 99,099) | 70.20% (64,526 of 91,911) | 0.00% (0 of 100,000) | 25.43% (25,067 of 98,558) | 94.62% (94,151 of 99,505) |
| 10 | 26.56% (26,249 of 98,847) | 70.66% (59,321 of 83,952) | 0.00% (0 of 100,000) | 26.85% (26,348 of 98,136) | 97.33% (96,754 of 99,411) |
<!-- /spatial:voters-1001 -->

## Compared with uniform voters

The project’s other voter models are uniform: every ballot is equally likely. Researchers call this [impartial culture](LEARN.md#a-model-is-an-assumption). With the same 101 voters and 100,000 elections, uniform voters tell a very different story.

- Uniform voters often have **no Condorcet winner** at all: 8.7% of elections with three candidates and 31.1% with six. On a line this never happens.
- When a Condorcet winner exists, uniform voters make STAR and RCV-IRV look **better**. STAR misses 1.1% to 1.6% and RCV-IRV 3.3% to 11.6%.
- Approval at 3 stars misses 20% to 29% of the time under both models. Plurality misses less often under uniform voters.

So uniform voters overstate voting cycles but understate how often STAR and RCV-IRV miss an existing Condorcet winner. Which model is closer to real elections is a separate question that real ballot data must answer.

<!-- spatial:uniform -->
| Candidates | STAR | RCV-IRV | Ranked Robin | Approval | Plurality |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 1.39% (1,270 of 91,267) | 3.31% (2,825 of 85,324) | 0.00% (0 of 91,267) | 25.71% (21,788 of 84,748) | 20.20% (17,140 of 84,835) |
| 4 | 1.56% (1,286 of 82,641) | 6.43% (4,395 of 68,316) | 0.00% (0 of 82,643) | 27.59% (20,908 of 75,774) | 30.74% (23,170 of 75,363) |
| 5 | 1.29% (972 of 75,150) | 9.17% (4,725 of 51,526) | 0.00% (0 of 75,151) | 28.18% (19,263 of 68,359) | 38.91% (26,042 of 66,935) |
| 6 | 1.09% (754 of 68,891) | 11.55% (4,310 of 37,325) | 0.00% (0 of 68,897) | 28.82% (17,986 of 62,416) | 44.55% (26,840 of 60,242) |
<!-- /spatial:uniform -->

Elections with no Condorcet winner under uniform voters, 101 voters and 100,000 elections each:

<!-- spatial:cycles -->
| Candidates | Elections with no Condorcet winner |
| ---: | ---: |
| 3 | 8,733 of 100,000 (8.73%) |
| 4 | 17,357 of 100,000 (17.36%) |
| 5 | 24,849 of 100,000 (24.85%) |
| 6 | 31,103 of 100,000 (31.10%) |
<!-- /spatial:cycles -->

## What this shows and what it does not

- **A model is an assumption.** These rates hold for this model. Real elections have parties, campaigns and more than one issue. Read them as evidence about the rules, not a forecast.
- **One dimension.** On a line a Condorcet winner always exists. With two or more issues it may not, and the median voter theorem no longer applies.
- **The spread of candidates matters.** Here candidates are spread evenly between −1 and 1 while most voters sit near the middle. Other choices would move the numbers.
- **Honest, full-scale ballots.** Every voter gives 5 stars to the nearest candidate and 0 to the farthest, with straight-line steps in between. Real voters may exaggerate, give only 0s and 5s, or leave part of the scale unused. Approval counts the candidates in the nearer half of each voter’s range.
- **Whole stars drive STAR’s misses.** A finer scale would likely lower them. This study does not test that.
- **Missing the Condorcet winner is one criterion.** A miss can still elect a close neighbour on the line. How far each winner stands from the median voter would be a natural next measure.
- **No lots.** When a method’s own tiebreak steps fail, the election leaves that method’s denominator. Each method’s denominator is stated.

## Repeat it

The browser simulator runs the same model: choose **Voters on a line** under **Ballots**. [Try three candidates](SIMULATE.md?event=condorcet-miss&a=1&model=spatial&candidates=3&voters=101&trials=1000&seed=42#simulator), then change **Candidates** to 10.

Every number on this page comes from the release client and is saved in [the study data](reference/spatial.json). [The study script](tools/spatial.py) reruns every cell and rewrites the tables. The [diagnosis example](examples/spatial.rs) recounts the same elections to find out why each miss happened.

```sh
cargo build --release --locked --bin election-search --example spatial
python3 -B tools/spatial.py            # every cell, several minutes
python3 -B tools/spatial.py --check    # three quick cells and the tables
cargo run --release -- simulate --model spatial --candidates 10 --voters 101 --trials 100000 --event condorcet-miss --method rcv-irv --examples 0
```
