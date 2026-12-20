# Voter models · How realistic are the invented voters?

Every rate on this site comes from invented voters, so every rate depends on how they were invented. Election Search offers eight voter models. **For questions about real electorates, use voters in groups on a map** (`clustered`). The simulator now starts with it. The other models stay for the jobs they do best: exact mathematics, tie handling and center squeeze.

Every model feeds the same five counts: [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html), [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) and [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html). Only the invented voters change.

[Try groups on a map](SIMULATE.md?event=condorcet-miss&a=0&model=clustered&candidates=5&voters=101&trials=10000&seed=42#simulator) · [The rules](#groups-on-a-map-the-rules) · [Who misses the Condorcet winner?](#who-misses-the-condorcet-winner-with-groups-on-a-map) · [Read more in the Library](#read-more-in-the-library)

## One test of realism: elections with no Condorcet winner

A **[Condorcet winner](LEARN.md#words-used-on-this-site)** beats every rival one-on-one. Sometimes there is none: A beats B, B beats C and C beats A. This is a **majority cycle**, like rock, paper, scissors.

In real elections cycles are rare but not impossible. The review the Library relies on puts them at roughly 1% to 10% of races, and the first known cycle in a ranked US public election came only in 2021 ([the evidence, claim-checked](https://masiarek.github.io/star-voting-library/07_Concepts/topics/condorcet/condorcet_criterion_claim_check.html)). A voter model that floods elections with cycles, or never produces one, tests the methods on elections unlike real ones.

**Groups on a map land in between.** With 101 voters, 0.22% of three-candidate elections have no Condorcet winner, rising to 2.67% with ten candidates. Random rankings (impartial culture) give 8.78% to 48.21%. Voters on a line give none.

<!-- models:cycles -->
| Candidates | Rankings only | Distinct stars | Voters on a line | One group on a map | Groups on a map |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 8.78% (8,784 of 100,000) | 8.73% (8,733 of 100,000) | 0.00% (0 of 100,000) | 0.15% (148 of 100,000) | 0.22% (216 of 100,000) |
| 4 | 17.43% (17,432 of 100,000) | 17.36% (17,357 of 100,000) | 0.00% (0 of 100,000) | 0.34% (341 of 100,000) | 0.49% (489 of 100,000) |
| 5 | 25.01% (25,008 of 100,000) | 24.85% (24,849 of 100,000) | 0.00% (0 of 100,000) | 0.56% (559 of 100,000) | 0.82% (820 of 100,000) |
| 6 | 31.33% (31,333 of 100,000) | 31.10% (31,103 of 100,000) | 0.00% (0 of 100,000) | 0.85% (847 of 100,000) | 1.20% (1,202 of 100,000) |
| 7 | 36.55% (36,552 of 100,000) | six at most | 0.00% (0 of 100,000) | 1.13% (1,130 of 100,000) | 1.54% (1,538 of 100,000) |
| 8 | 41.11% (41,111 of 100,000) | six at most | 0.00% (0 of 100,000) | 1.40% (1,400 of 100,000) | 1.90% (1,903 of 100,000) |
| 9 | 45.00% (45,001 of 100,000) | six at most | 0.00% (0 of 100,000) | 1.65% (1,647 of 100,000) | 2.27% (2,271 of 100,000) |
| 10 | 48.21% (48,206 of 100,000) | six at most | 0.00% (0 of 100,000) | 1.87% (1,866 of 100,000) | 2.67% (2,667 of 100,000) |
<!-- /models:cycles -->

Each cell counts the elections with no Condorcet winner, out of 100,000 elections with 101 voters and seed 42. With an odd number of voters and strict rankings no one-on-one contest can tie, so each of these elections is a majority cycle. Distinct stars allow six candidates at most.

- **Random voters flood the elections with cycles.** With ten candidates, 48.21% of random-ranking elections have no Condorcet winner. Distinct stars give nearly the same rates, because they too make every ranking equally likely.
- **A line never produces one.** With an odd number of voters, the favourite of the voter in the middle beats everyone ([why](SPATIAL.md#why-a-condorcet-winner-always-exists-here)).
- **On a map, cycles appear but stay rare.** Groups add about half as many again as one group: 216 against 148 with three candidates, 2,667 against 1,866 with ten.
- **Compared with real elections,** groups on a map sit below the review’s 1% to 10% for three to five candidates and inside it for six to ten (1.20% to 2.67%). We did not tune the model to match. See [the caveat](#an-honest-caveat).

### More voters

<!-- models:cycles-1001 -->
| Candidates | Rankings only | Voters on a line | One group on a map | Groups on a map |
| ---: | ---: | ---: | ---: | ---: |
| 3 | 8.91% (8,915 of 100,000) | 0.00% (0 of 100,000) | 0.02% (16 of 100,000) | 0.07% (72 of 100,000) |
| 4 | 17.57% (17,569 of 100,000) | 0.00% (0 of 100,000) | 0.05% (48 of 100,000) | 0.20% (198 of 100,000) |
| 5 | 25.16% (25,165 of 100,000) | 0.00% (0 of 100,000) | 0.06% (57 of 100,000) | 0.34% (335 of 100,000) |
| 6 | 31.74% (31,739 of 100,000) | 0.00% (0 of 100,000) | 0.09% (86 of 100,000) | 0.48% (476 of 100,000) |
| 7 | 36.71% (36,707 of 100,000) | 0.00% (0 of 100,000) | 0.10% (102 of 100,000) | 0.66% (657 of 100,000) |
| 8 | 41.66% (41,663 of 100,000) | 0.00% (0 of 100,000) | 0.12% (117 of 100,000) | 0.83% (828 of 100,000) |
| 9 | 45.28% (45,278 of 100,000) | 0.00% (0 of 100,000) | 0.17% (170 of 100,000) | 1.00% (1,001 of 100,000) |
| 10 | 48.90% (48,898 of 100,000) | 0.00% (0 of 100,000) | 0.19% (191 of 100,000) | 1.13% (1,133 of 100,000) |
<!-- /models:cycles-1001 -->

The same count with 1,001 voters per election.

With ten times as many voters, the random models barely change: impartial culture’s cycles never fade. **One group fades almost to nothing**: 16 of 100,000 three-candidate elections and 191 with ten. A single bell-shaped crowd is symmetric around its middle, so in a large electorate the candidate nearest the middle usually beats everyone. **Groups keep four to seven times as many cycles**: 72 with three candidates and 1,133 with ten. Real electorates are lumpy, with parties, regions and communities, and the groups keep that lumpiness at any size. This is the main reason to use them.

At this size groups on a map stay at 0.07% to 1.13%, at the low end of the review’s range or below it.

## The eight models

| Model | How voters are invented | What it is good for |
| --- | --- | --- |
| **Groups on a map** (`clustered`) | Voters form groups on two issues and prefer nearer candidates. [Rules](#groups-on-a-map-the-rules) | Questions about realistic electorates. Cycles occur, but rarely. |
| **One group on a map** (`map`) | The same map, with every voter in one bell-shaped crowd. | A control: what the groups add. |
| **Voters on a line** (`spatial`) | Voters and candidates on a left–right line. [Rules](SPATIAL.md#the-voter-model) | [Center squeeze](SPATIAL.md). A Condorcet winner always exists with an odd number of voters, so it never tests a cycle. |
| **Distinct stars** (`strict-stars`) | Each voter deals six cards marked 0 to 5 stars at random. [Rules](LEARN.md#a-model-is-an-assumption) | Testing counting rules, and comparison with [exact mathematics](RANKED.md). The command-line default, so published commands still reproduce. |
| **Stars with ties** (`stars`) | Each candidate gets 0–5 stars independently. | Tie handling. |
| **Ties left to right** (`left-to-right`) and **seeded ties** (`seeded-stars`) | The same stars, with an order inside each voter’s ties. [Rules](TIED_SCORES.md) | How an assumed order changes RCV-IRV. |
| **Rankings only** (`rankings`) | Every ranking equally likely: [impartial culture](https://en.wikipedia.org/wiki/Impartial_culture). | Exact answers and the two [monotonicity](MONOTONICITY.md) searches. |

The random models are a deliberate stress test. No voter shares anything with any other, so the electorate has no structure for a method to find. The map models give voters shared positions, and with them a candidate most voters can live with.

## Groups on a map: the rules

Picture a map with two issues. Left to right is the first issue, such as the economy. Down to up is the second, such as social questions. It counts half as much.

1. **Voters join groups.** Voters arrive one at a time. On each issue, a new voter picks one of the earlier voters at random and joins that voter’s group. Sometimes the new voter starts a group of their own instead. Big groups attract more members, so a few groups are large and many are small. With 101 voters there are about five groups per issue on average.
2. **Groups differ by issue.** A voter’s group on the economy is chosen separately from their group on social questions. Two voters can agree on one issue and disagree on the other. These **cross-cutting** groups are what let cycles happen.
3. **Voters stand near their group.** Each group has a centre. Each voter stands near it, with a spread half the size of the spread between centres.
4. **Candidates come from the same groups.** Each candidate joins the group of a randomly chosen voter on each issue and stands near its centre.
5. **Voters prefer nearer candidates.** Each voter ranks candidates by distance on the map, nearest first. Stars follow distance: 5 for the nearest, 0 for the farthest, the rest in a straight line between, rounded to a whole star.

**One group on a map** follows the same rules with every voter and candidate in a single group.

### The exact rules

These details let anyone rebuild the same ballots. The code is in [the study module](src/study.rs).

1. Each election has its own random stream (`splitmix64-v1`), started from the seed plus the election number, as for every other model.
2. Voters come first, in order. On each issue, voter number *i*, counting from 0, draws a whole number *r* from 0 to *i*. If *r* < *i* the voter joins the group of voter *r* on that issue. If *r* = *i* the voter starts a new group. This is a [Chinese restaurant process](https://en.wikipedia.org/wiki/Chinese_restaurant_process) with concentration 1. The expected number of groups is 1 + ½ + ⅓ + … + 1/*n*: 5.2 with 101 voters and 7.5 with 1,001.
3. A new group’s centre is a bell-curve draw: the sum of twelve uniform draws from [0, 1), minus 6. It has mean 0 and standard deviation 1. Each voter’s position is the centre plus their own bell-curve draw divided by 2.
4. Candidates come next, in order A, B, C and so on. On each issue, a candidate joins the group of a voter drawn uniformly from all voters, and stands at its centre plus their own bell-curve draw divided by 2.
5. Positions on issue 2 are halved. All positions are whole numbers of tiny steps of 2⁻³⁴, so every computer and every browser draws the same ballots.
6. The squared distance is computed exactly. A voter ranks candidates by it, nearest first. An exact tie, which practically never happens, keeps alphabetical order.
7. Stars are 5 × (farthest − distance) ÷ (farthest − nearest), rounded to the nearest whole star, with halves rounded up. Here a distance is the whole-number square root of the squared distance. Two nearby candidates can round to the same stars while the ranking still separates them, as [on the line](SPATIAL.md#when-equal-stars-hide-a-preference).

### How it compares with the model in the STAR paper

[Wolk, Quinn and Ogren (2023)](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reference/wolk_quinn_ogren_2023.html), the peer-reviewed STAR study, chose a clustered spatial model for the same reason: impartial culture produces too many cycles and a single bell curve too few. Their model is richer. It draws any number of issues with decreasing weights, bundles related issues into views and lets voters form groups within each view ([how that model is built](https://masiarek.github.io/star-voting-library/03_STAR_PR/01_Learn/simulating_pr.html#how-the-clustered-spatial-model-is-built)). Ours keeps two of its ideas: groups that grow by joining earlier voters, and separate groups for separate issues. It fixes two issues weighted 1 and ½, so it can run in the browser and be described in seven rules.

### An honest caveat

Choosing a model because its cycle rate looks realistic is a calibration choice, not a neutral one. We fixed the group rule, the half-size spread and the half-weight second issue before measuring, and did not tune them to hit a target. The model is still a model. Stars that follow distance assume every voter uses the full 0–5 scale and scores honestly. The [Library’s caution](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html#the-standing-caveat-results-are-conditional-on-the-model) applies here too: every conclusion is conditional on the model.

## Who misses the Condorcet winner with groups on a map?

When a Condorcet winner exists, how often does each method elect someone else? 100,000 elections with 101 voters, seed 42. The first number in parentheses counts misses. The second counts elections where a Condorcet winner existed and the method decided a winner.

<!-- models:misses -->
| Candidates | STAR | RCV-IRV | Ranked Robin | Approval | Plurality |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 3.06% (3,051 of 99,741) | 7.62% (7,534 of 98,839) | 0.00% (0 of 99,784) | 15.97% (15,601 of 97,702) | 20.67% (20,329 of 98,362) |
| 4 | 7.04% (6,994 of 99,350) | 16.28% (15,488 of 95,131) | 0.00% (0 of 99,511) | 25.02% (23,777 of 95,044) | 34.38% (33,440 of 97,258) |
| 5 | 10.47% (10,364 of 98,974) | 24.08% (21,000 of 87,219) | 0.00% (0 of 99,180) | 31.73% (29,555 of 93,157) | 44.80% (43,096 of 96,205) |
| 6 | 13.33% (13,130 of 98,536) | 31.24% (23,585 of 75,492) | 0.00% (0 of 98,798) | 37.05% (33,916 of 91,539) | 52.88% (50,271 of 95,058) |
| 7 | 16.09% (15,794 of 98,138) | 37.75% (23,344 of 61,844) | 0.00% (0 of 98,462) | 41.54% (37,417 of 90,076) | 59.38% (55,818 of 93,998) |
| 8 | 18.62% (18,192 of 97,702) | 43.85% (20,560 of 46,887) | 0.00% (0 of 98,097) | 45.29% (40,094 of 88,534) | 64.42% (59,771 of 92,780) |
| 9 | 20.87% (20,296 of 97,237) | 49.04% (15,941 of 32,505) | 0.00% (0 of 97,729) | 48.46% (42,203 of 87,097) | 68.66% (62,883 of 91,591) |
| 10 | 22.83% (22,083 of 96,738) | 53.29% (11,011 of 20,662) | 0.00% (0 of 97,333) | 51.44% (43,924 of 85,390) | 71.83% (64,988 of 90,479) |
<!-- /models:misses -->

- **Center squeeze is much rarer with groups.** With three candidates, RCV-IRV misses the Condorcet winner in 7.62% of decided elections here, against 33.90% [on a line](SPATIAL.md#the-answer-in-one-table). Candidates come from the voters’ own groups, so the Condorcet winner is less often squeezed between two rivals. The rate still rises to 53.29% with ten candidates.
- **STAR misses less often than RCV-IRV at every size**, from 3.06% with three candidates to 22.83% with ten. On a line the STAR rates were 4.02% and 32.30%.
- **Ranked Robin never misses**, because it elects any Condorcet winner.
- **Approval** at 3 stars or more misses more often than RCV-IRV up to eight candidates and less often at nine and ten. **Plurality** misses most at every size, from 20.67% to 71.83%.
- **Watch the denominators.** With ten candidates, ties for last place stopped 78,766 of the 100,000 RCV-IRV counts. Its 53.29% comes from the 20,662 decided elections that had a Condorcet winner. STAR decided 96,738 of them.

### Full counts

Every rate with its numerator, denominator, 95% [Wilson interval](LEARN.md#more-elections-smaller-error) and the elections left out. “No Condorcet winner” elections have nothing to miss. “Tie unresolved” means the method’s own tiebreak steps could not settle a tie. Election Search reports these and never draws lots.

<!-- models:full -->
| Candidates | Method | Missed | Eligible | Rate | 95% interval | Left out |
| ---: | --- | ---: | ---: | ---: | --- | --- |
| 3 | STAR | 3,051 | 99,741 | 3.06% | 2.95% to 3.17% | 43 tie unresolved, 216 no Condorcet winner |
| 3 | RCV-IRV | 7,534 | 98,839 | 7.62% | 7.46% to 7.79% | 949 tie unresolved, 212 no Condorcet winner |
| 3 | Ranked Robin | 0 | 99,784 | 0.00% | 0.00% to 0.004% | 7 tie unresolved, 209 no Condorcet winner |
| 3 | Approval | 15,601 | 97,702 | 15.97% | 15.74% to 16.20% | 2,109 tie unresolved, 189 no Condorcet winner |
| 3 | Plurality | 20,329 | 98,362 | 20.67% | 20.42% to 20.92% | 1,428 tie unresolved, 210 no Condorcet winner |
| 4 | STAR | 6,994 | 99,350 | 7.04% | 6.88% to 7.20% | 162 tie unresolved, 488 no Condorcet winner |
| 4 | RCV-IRV | 15,488 | 95,131 | 16.28% | 16.05% to 16.52% | 4,413 tie unresolved, 456 no Condorcet winner |
| 4 | Ranked Robin | 0 | 99,511 | 0.00% | 0.00% to 0.004% | 489 no Condorcet winner |
| 4 | Approval | 23,777 | 95,044 | 25.02% | 24.74% to 25.29% | 4,505 tie unresolved, 451 no Condorcet winner |
| 4 | Plurality | 33,440 | 97,258 | 34.38% | 34.08% to 34.68% | 2,265 tie unresolved, 477 no Condorcet winner |
| 5 | STAR | 10,364 | 98,974 | 10.47% | 10.28% to 10.66% | 209 tie unresolved, 817 no Condorcet winner |
| 5 | RCV-IRV | 21,000 | 87,219 | 24.08% | 23.79% to 24.36% | 12,082 tie unresolved, 699 no Condorcet winner |
| 5 | Ranked Robin | 0 | 99,180 | 0.00% | 0.00% to 0.004% | 4 tie unresolved, 816 no Condorcet winner |
| 5 | Approval | 29,555 | 93,157 | 31.73% | 31.43% to 32.03% | 6,098 tie unresolved, 745 no Condorcet winner |
| 5 | Plurality | 43,096 | 96,205 | 44.80% | 44.48% to 45.11% | 3,001 tie unresolved, 794 no Condorcet winner |
| 6 | STAR | 13,130 | 98,536 | 13.33% | 13.11% to 13.54% | 264 tie unresolved, 1,200 no Condorcet winner |
| 6 | RCV-IRV | 23,585 | 75,492 | 31.24% | 30.91% to 31.57% | 23,605 tie unresolved, 903 no Condorcet winner |
| 6 | Ranked Robin | 0 | 98,798 | 0.00% | 0.00% to 0.004% | 4 tie unresolved, 1,198 no Condorcet winner |
| 6 | Approval | 33,916 | 91,539 | 37.05% | 36.74% to 37.36% | 7,354 tie unresolved, 1,107 no Condorcet winner |
| 6 | Plurality | 50,271 | 95,058 | 52.88% | 52.57% to 53.20% | 3,796 tie unresolved, 1,146 no Condorcet winner |
| 7 | STAR | 15,794 | 98,138 | 16.09% | 15.87% to 16.32% | 327 tie unresolved, 1,535 no Condorcet winner |
| 7 | RCV-IRV | 23,344 | 61,844 | 37.75% | 37.37% to 38.13% | 37,221 tie unresolved, 935 no Condorcet winner |
| 7 | Ranked Robin | 0 | 98,462 | 0.00% | 0.00% to 0.004% | 3 tie unresolved, 1,535 no Condorcet winner |
| 7 | Approval | 37,417 | 90,076 | 41.54% | 41.22% to 41.86% | 8,546 tie unresolved, 1,378 no Condorcet winner |
| 7 | Plurality | 55,818 | 93,998 | 59.38% | 59.07% to 59.70% | 4,539 tie unresolved, 1,463 no Condorcet winner |
| 8 | STAR | 18,192 | 97,702 | 18.62% | 18.38% to 18.87% | 402 tie unresolved, 1,896 no Condorcet winner |
| 8 | RCV-IRV | 20,560 | 46,887 | 43.85% | 43.40% to 44.30% | 52,252 tie unresolved, 861 no Condorcet winner |
| 8 | Ranked Robin | 0 | 98,097 | 0.00% | 0.00% to 0.004% | 1 tie unresolved, 1,902 no Condorcet winner |
| 8 | Approval | 40,094 | 88,534 | 45.29% | 44.96% to 45.61% | 9,771 tie unresolved, 1,695 no Condorcet winner |
| 8 | Plurality | 59,771 | 92,780 | 64.42% | 64.11% to 64.73% | 5,422 tie unresolved, 1,798 no Condorcet winner |
| 9 | STAR | 20,296 | 97,237 | 20.87% | 20.62% to 21.13% | 502 tie unresolved, 2,261 no Condorcet winner |
| 9 | RCV-IRV | 15,941 | 32,505 | 49.04% | 48.50% to 49.59% | 66,731 tie unresolved, 764 no Condorcet winner |
| 9 | Ranked Robin | 0 | 97,729 | 0.00% | 0.00% to 0.004% | 1 tie unresolved, 2,270 no Condorcet winner |
| 9 | Approval | 42,203 | 87,097 | 48.46% | 48.12% to 48.79% | 10,902 tie unresolved, 2,001 no Condorcet winner |
| 9 | Plurality | 62,883 | 91,591 | 68.66% | 68.36% to 68.96% | 6,268 tie unresolved, 2,141 no Condorcet winner |
| 10 | STAR | 22,083 | 96,738 | 22.83% | 22.56% to 23.09% | 611 tie unresolved, 2,651 no Condorcet winner |
| 10 | RCV-IRV | 11,011 | 20,662 | 53.29% | 52.61% to 53.97% | 78,766 tie unresolved, 572 no Condorcet winner |
| 10 | Ranked Robin | 0 | 97,333 | 0.00% | 0.000% to 0.004% | 3 tie unresolved, 2,664 no Condorcet winner |
| 10 | Approval | 43,924 | 85,390 | 51.44% | 51.10% to 51.77% | 12,248 tie unresolved, 2,362 no Condorcet winner |
| 10 | Plurality | 64,988 | 90,479 | 71.83% | 71.53% to 72.12% | 7,038 tie unresolved, 2,483 no Condorcet winner |
<!-- /models:full -->

## Try it

[Run 10,000 elections with five candidates](SIMULATE.md?event=condorcet-miss&a=0&model=clustered&candidates=5&voters=101&trials=10000&seed=42#simulator) in the browser, then switch **Ballots** to compare models. Open an example to see each voter’s stars beside their ranking.

In Rust, repeat any cell:

```sh
cargo run --release -- simulate --model clustered --event condorcet-miss --method star --candidates 5 --voters 101 --trials 100000 --examples 0
```

Use `--method rr` to count the elections with no Condorcet winner. Ranked Robin elects a Condorcet winner whenever one exists, so the elections it leaves out are exactly those without one. `python3 -B tools/models.py` remeasures every table on this page and saves [the data](reference/models.json).

## Read more in the Library

The [STAR Voting Library](https://masiarek.github.io/star-voting-library/) explains the models in more depth:

- [Election simulation models](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html) · the full menu, from impartial culture to spatial models, and why results are conditional on the model
- [The spatial model](https://masiarek.github.io/star-voting-library/07_Concepts/topics/spatial_voting_model.html) · voters and candidates as points on a map, the median voter and center squeeze
- [Statistical cultures](https://masiarek.github.io/star-voting-library/07_Concepts/topics/statistical_cultures.html) · what the random models are called and what their parameters do
- [The six Euclidean spaces](https://masiarek.github.io/star-voting-library/07_Concepts/topics/euclidean_spaces.html) · the shapes simulated electorates are drawn from
- [vse-sim, read from source](https://masiarek.github.io/star-voting-library/07_Concepts/topics/vse_sim.html) · the hierarchical-cluster model behind the published VSE charts
- [Simulating proportional systems](https://masiarek.github.io/star-voting-library/03_STAR_PR/01_Learn/simulating_pr.html#how-the-clustered-spatial-model-is-built) · how the STAR paper’s clustered model is built
- [Wolk, Quinn and Ogren (2023)](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reference/wolk_quinn_ogren_2023.html) · why the STAR paper chose a clustered model
