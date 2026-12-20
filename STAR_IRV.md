# When STAR and RCV-IRV disagree

[STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) uses scores to choose two finalists. [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) (instant runoff) eliminates the candidate with the fewest first choices and transfers those ballots. **Next example** finds a new election where they choose different winners.

[Seven worked examples](#standard-examples) · [Equal stars](TIED_SCORES.md) · [Follow one ballot](REPORTING.md#rcv-irv-rounds-and-transfers) · [Round reports](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV_IRV_reporting.html) · [How many cases exist?](#how-many-cases-exist) · [More candidates](#do-more-candidates-make-it-easier)

Choose **3 to 10 candidates**. Above six, some scores must tie. The finder then uses [left-to-right order inside ties](TIED_SCORES.md) unless you select the seeded rule. With many candidates, try five voters for a quick example or 101 for more transfers.

<!-- finder -->

## Standard examples

**Which winner looks better?** Try three tests. Who has more first choices? Who has more total stars? Which candidate would beat every rival in a separate one-on-one vote? The last is the [Condorcet winner](LEARN.md#words-used-on-this-site). These tests can favor different candidates. Total stars measure support on the stated scale. A 5–4 preference counts just as much as a 5–0 preference in a head-to-head vote.

Each example uses five synthetic voters. Open a trial to try the controls. Each saved report includes the ballots, Larry Hastings’s STAR count, the one-on-one comparisons and the Rust RCV-IRV count.

### 1. The highest score or the head-to-head winner?

**STAR elects A. RCV-IRV elects B.** A leads with 14 stars. C has 13 and B has 11. That keeps B out of the STAR runoff, where A beats C 3–2. Only one voter puts A first. When RCV-IRV eliminates A, that voter transfers to B. **B has the stronger head-to-head case**, beating both A and C 3–2. **A has the stronger score case**, with three more stars than B.

[Trial 3](STAR_IRV.md?candidates=3&voters=5&trial=3#finder) · [Full tabulation](docs/comparisons/strict-stars-3-5-3_tabulated.txt)

### 2. A compromise with one first choice

**STAR elects C. RCV-IRV elects A.** C has 15 stars, A has 13 and B has 12. C beats each rival 3–2. **Both total support and head-to-head wins favor C.** The first choices tell a different story. A and B each have two. C has one, so RCV-IRV eliminates C and the ballot moves to A. That gives A a majority against B. [See how center squeeze works](SPATIAL.md#a-small-example-of-center-squeeze).

[Trial 8](STAR_IRV.md?candidates=3&voters=5&trial=8#finder) · [Full tabulation](docs/comparisons/strict-stars-3-5-8_tabulated.txt)

### 3. A majority misses the STAR runoff

**RCV-IRV elects A immediately.** Three voters put A first. All three give A just three stars and the other two give A zero. With nine stars, A finishes behind B (11) and C (10). **STAR elects B** over C, 3–2. A wins the first-choice and head-to-head tests. B leads in total stars. [What does the majority criterion test?](CRITERIA.md)

[Trial 182](STAR_IRV.md?candidates=3&voters=5&trial=182#finder) · [Full tabulation](docs/comparisons/strict-stars-3-5-182_tabulated.txt)

### 4. Every candidate loses a matchup

**STAR elects B. RCV-IRV elects C.** B leads with 14 stars and beats A 3–2. C beats B 3–2, but A beats C 3–2. This is a cycle. B and C each start with two first choices. If you compare just the two winners, C has the edge. A different opponent reverses that advantage.

[Trial 5](STAR_IRV.md?candidates=3&voters=5&trial=5#finder) · [Full tabulation](docs/comparisons/strict-stars-3-5-5_tabulated.txt)

## Equal stars

A voter gives **A 5, B 4, C 5**. That tells us **A = C > B**. [STAR keeps both fives](https://www.starvoting.org/faq). If A and C meet in the runoff, this ballot counts as equal support. Neither gets a preference vote. If A and B meet, it counts for A.

RCV-IRV here requires one complete ranking per voter. Both **A > C > B** and **C > A > B** fit the scores. The ballot alone cannot tell us which one to use.

- **Distinct stars** is the default. Draw scores from 0 through 5 without replacement on each ballot. Sort from highest to lowest, including zero. No ordering is added.
- **Ties · left to right** draws each score independently. It puts the earlier column first within each equal-score group, including zeroes. This can favor earlier names. [Try three, seven or ten candidates](TIED_SCORES.md) and see what the order changes.
- **Ties · seeded order** uses the same scores as left to right. After drawing all the scores, Rust shuffles the candidate list separately for each voter using the same seeded generator. It then sorts by descending score, keeping the shuffled order only within ties, including tied zeroes. The seed (42), trial number, field size and voter count reproduce every step. The table marks each assumed ranking. Choosing A first on every tie would systematically favor A.
- **Check the assumption.** When there are at most 4,096 combinations, the report runs RCV-IRV for every way to order the tied groups, independently on each ballot. It counts wins and unresolved outcomes. Above that limit it compares just the two named rules on the same ballots. These counts describe possible orders. They cannot tell us how voters would actually rank the candidates.

The [general simulator](SIMULATE.md) also offers scores with ties and **no** added ranking. It excludes an ambiguous election from a strict RCV-IRV comparison. The [spatial model](SPATIAL.md) has separate information about voter distances and uses that order before rounding scores. A tie between two scores on one ballot is different from a tie for last place in an election. The latter still stops the RCV-IRV count here.

### 5. One tied ballot changes the winner

**STAR elects A over B, 3–2.** The voter with 5, 4, 5 favors A over B either way. The seeded ranking puts C first, so RCV-IRV starts A 1, B 2, C 2. A drops out and C wins 3–2. Put A above C instead and C drops out. A wins 3–2. **The disagreement depends entirely on that one assumption.**

[Trial 116](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=116#finder) · [Full tabulation](docs/comparisons/seeded-stars-3-5-116_tabulated.txt)

### 6. One tied ballot leaves the winner unchanged

**STAR elects C. RCV-IRV elects A under both possible orders.** The voter with 5, 3, 3 puts A first. A stays in the race, so the order between B and C never affects that ballot’s transfer. C and A tie at 15 stars. C wins their runoff 3–2 and beats B too. A wins the final against B 3–2.

[Trial 99](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=99#finder) · [Full tabulation](docs/comparisons/seeded-stars-3-5-99_tabulated.txt)

### 7. Two tied ballots create a first-choice majority

B leads A by 18 stars to 15. **STAR elects A** by two preferences to one, with two equal-support ballots. Both of those voters gave A and B the same top score. The seeded rankings put B first on both, giving **B three first choices and the RCV-IRV win**. Of the four ways to order those two ties, only that one elects B. The other three elect A. The apparent majority for B depends on preferences the scores do not express.

[Trial 16](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=16#finder) · [Full tabulation](docs/comparisons/seeded-stars-3-5-16_tabulated.txt)

## How many cases exist?

**Three candidates and five voters give exactly 14,149,812 disagreements** under the distinct-stars rules. Keep candidate names fixed. One ballot has 6 × 5 × 4 = 120 possible score rows. Allow repeated rows and ignore voter order. Choosing five rows this way gives 124 choose 5, or 225,150,024 profiles. If we kept only rankings, there would be just six orders and 252 profiles. [Why the stars matter](SCORES.md#what-if-only-the-rankings-survived)

| Result | Distinct profiles | Ordered lists of five ballots |
| --- | ---: | ---: |
| Same winner | 210,762,912 | 23,282,422,140 |
| Different winners | 14,149,812 | 1,573,497,420 |
| Unresolved | 237,300 | 27,280,440 |
| Total | 225,150,024 | 24,883,200,000 |

The simulation draws each voter independently. A profile with five different ballots can occur in 120 orders, while five identical ballots have only one order. Weighting by those orders gives a **6.33%** disagreement rate among elections both methods decide. Including unresolved trials in the search effort, expect about one example per 16 random draws. The [exact Rust count](examples/five_voters.rs) uses candidate symmetry and restores all six labelings. Run `cargo run --release --locked --example five_voters` to reproduce the table.

**Next example** samples numbered trials and skips agreements and unresolved results. **Previous** searches back toward trial 1, including after you reopen a shared link. A search pauses after 100,000 trials without a match. The limit is ten million trials per setting. Profiles can repeat. Use **Copy link** to save a result and **How often?** to count hits and exclusions over the first 10,000 trials of the same sequence.

## Do more candidates make it easier?

**It depends on how many voters there are.** Each setting below uses 10,000 synthetic elections with distinct scores and seed 42. “Found” counts disagreements. “Decided” counts all elections with two clear winners, including agreements.

| Candidates | 5 voters · found | Decided | 101 voters · found | Decided |
| ---: | ---: | ---: | ---: | ---: |
| 3 | 599 | 9,987 | 770 | 9,334 |
| 4 | 668 | 7,622 | 1,208 | 8,151 |
| 5 | 7 | 2,788 | 1,311 | 6,756 |
| 6 | 8 | 2,108 | 1,345 | 5,415 |

With 101 voters, larger fields produced more examples in this run. With five voters, **four candidates** produced the most. Several candidates can tie at zero first choices. If nobody has a majority, a tie for last place stops this version of RCV-IRV. With two candidates and distinct scores both methods use the same head-to-head vote. Six is the largest field where everyone can receive a different whole-star score. See [how to report all 325 pairs with 26 candidates](REPORTING.md#large-fields).

[Try five voters](SIMULATE.md?event=different&a=0&b=1&model=strict-stars&candidates=3&voters=5&trials=10000&seed=42#simulator) · [Try 101 voters](SIMULATE.md?event=different&a=0&b=1&model=strict-stars&candidates=6&voters=101&trials=10000&seed=42#simulator) · [Include Ranked Robin](FIND.md?mode=star-irv&size=3-5#finder) · [Back to the generator](#finder)
