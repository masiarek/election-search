# When STAR and RCV-IRV disagree

[STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) uses scores to choose two finalists. [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) (instant runoff) eliminates the candidate with the fewest first choices and transfers those ballots. **Next example** finds a new election where they choose different winners.

[How often by candidate count?](CANDIDATE_COUNT.md#chart) · [Which winner?](BEST.md#benchmark) · [Seven worked examples](#standard-examples) · [Equal stars](TIED_SCORES.md) · [Follow one ballot](REPORTING.md#rcv-irv-rounds-and-transfers) · [Round reports](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV_IRV_reporting.html) · [How many cases exist?](#how-many-cases-exist) · [More candidates](#do-more-candidates-make-it-easier)

Choose **3 to 10 candidates**. Above six, some scores must tie. The finder then uses [left-to-right order inside ties](TIED_SCORES.md) unless you select the seeded rule. With many candidates, try five voters for a quick example or 101 for more transfers.

<!-- finder -->

[3–5 candidates](FIELD_EXAMPLES.md) · [6 candidates](SIX_CANDIDATES.md) · [7–10 candidates](ABOVE_SIX.md) · [All 19 illustrated references](https://masiarek.github.io/star-voting-library/method_comparisons/winner_tests/index.html)

## Can a ballot run out of choices here?

**Every ballot in this finder ranks everyone.** When a candidate leaves, the vote can skip a second choice who is already out and reach a third. A vote for a losing finalist stays in the final tally. Some backups may never receive a vote, but every ballot stays active.

[Follow ballot 7 through a transfer to rank three](REPORTING.md#rcv-irv-rounds-and-transfers). Then [change one ballot in a race with a three-rank limit](https://masiarek.github.io/rcv-irv-library/exhaustion.html#change-one-ballot). That is where a voter can fill every space and still have no remaining choice.

## What does “better” mean?

**Choose the question first.** The finder compares the two winners on the same original ballots. Choose **RCV-IRV** or **STAR**, then select a test. **Either** shows any disagreement. Try a different test and the search restarts from the same seed.

| Test | What the winner must do | What it leaves open |
| --- | --- | --- |
| [Beats every rival](STAR_IRV.md?favor=irv&test=all#finder) | Win a separate one-on-one comparison against each other candidate. This is the [Condorcet winner](LEARN.md#words-used-on-this-site). | The winner can have fewer total stars. Sometimes nobody wins every matchup. |
| [Sole Schulze winner](STAR_IRV.md?favor=star&test=schulze#finder) | If someone beats every rival, Schulze picks that candidate. If not, it follows chains of head-to-head wins (A beats B, B beats C) and picks the candidate whose chains are strongest. Each full tabulation shows the calculation. [How Schulze works](BEST.md#when-no-one-beats-every-rival). | It counts only which candidate each voter scored higher, not by how many stars. It can still tie, as in the example below, where every matchup is 3–2. A tie does not qualify. |
| [Beats the other winner](STAR_IRV.md?favor=irv&test=pair#finder) | Get more preference votes than the other method’s winner when comparing just those two. | A third candidate may beat both. A cycle is possible too. |
| [More stars than the other winner](STAR_IRV.md?favor=irv&test=stars#finder) | Earn a larger sum of stars across all voters than the other winner. | A larger sum can come from a minority with strong preferences. Another candidate may have even more stars. |

**A 5–4 ballot and a 5–0 ballot** each give the higher-scored candidate one head-to-head vote. In the star totals they give that candidate an advantage of one and five stars respectively. Equal stars contribute equally to the totals and give neither candidate a preference vote. A tie fails the selected test. The [order added to tied scores](#equal-stars) can change the RCV-IRV winner, but it never supplies evidence for these tests.

[Find an RCV-IRV winner who beats everyone](STAR_IRV.md?favor=irv&test=all#finder) · [Try the same test for STAR](STAR_IRV.md?favor=star&test=all#finder) · [Compare three meanings of “winner”](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/properties_and_limits/STAR_three_winner_notions.html)

**Can the RCV-IRV winner have more stars than the STAR winner?** Yes. In this election A has the most stars, but STAR elects C.

- **STAR** sends A (13 stars) and C (12) to the runoff. B (11) is out. In the runoff, 3 of 5 voters prefer C, so **C wins 3–2**.
- **RCV-IRV** starts with A 2, B 2 and C 1, so C is eliminated. That one ballot ranks A next and moves to A. **A beats B 3–2.**

**How can both happen?** The voters go in a circle. C beats A, A beats B and B beats C, each 3–2. Nobody beats every rival, so the two tests point in different directions. A has the most stars and C beats A head-to-head.

[![Play both counts. A leads in stars but loses the runoff to C. C transfers one vote to A in RCV-IRV.](docs/comparisons/strict-stars-3-5-45.svg)](STAR_IRV.md?candidates=3&voters=5&trial=45&favor=irv&test=stars#replay)

[Trial 45](STAR_IRV.md?candidates=3&voters=5&trial=45&favor=irv&test=stars#finder) · [BetterVoting · BV2325](https://bettervoting.com/kw384x/results) · [Full tabulation](docs/cases_tabulated/bv2325_kw384x_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-3-5-45_tabulated.txt)

**The finder selects examples on purpose.** A selected example cannot tell us how often a pattern occurs. The **Rate of all disagreements** link runs 10,000 simulated elections and counts how often STAR and RCV-IRV choose different winners. It does not count how often the winner passes the test you selected.

## Standard examples

Each picture shows the same five synthetic voters counted two ways. **Select a picture to play it.** Each STAR bar adds up stars. Each tile shows one ballot in the runoff. An equals sign means the voter scored the two finalists equally. In RCV-IRV, each band follows ballots to their next remaining choice. A wider band carries more votes.

The pictures use Election Search’s Rust counts. Each **Full tabulation** includes the ballots, Larry Hastings’s independent STAR count, the one-on-one comparisons and the Rust RCV-IRV count. [What makes a winner look better?](#what-does-better-mean)

### 1. The highest score or the head-to-head winner?

**STAR elects A.** A leads with 14 stars. C has 13 and B has 11. That keeps B out of the runoff, where A beats C 3–2.

**RCV-IRV elects B.** B and C start with two first choices each. Only one voter puts A first. That ballot ranks A above B above C. When A drops out, it moves to B, who beats C 3–2.

**Which result looks better?** B also beats A 3–2 in a separate comparison, so B wins against every rival. A has the stronger score case, with three more stars than B. [Browse more RCV-IRV wins against every rival](STAR_IRV.md?candidates=3&voters=5&favor=irv&test=all&trial=3#finder).

[![Play both counts. A wins the STAR runoff 3–2. A’s ballot transfers to B for a 3–2 RCV-IRV win.](docs/comparisons/strict-stars-3-5-3.svg)](STAR_IRV.md?candidates=3&voters=5&trial=3#replay)

[Trial 3](STAR_IRV.md?candidates=3&voters=5&trial=3#finder) · [BetterVoting · BV2318](https://bettervoting.com/jkq3r2/results) · [Full tabulation](docs/cases_tabulated/bv2318_jkq3r2_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-3-5-3_tabulated.txt)

### 2. A compromise with one first choice

**STAR elects C. RCV-IRV elects A.** C has 15 stars, A has 13 and B has 12. C beats each rival 3–2. **Both total support and head-to-head wins favor C.** The first choices tell a different story. A and B each have two. C has one, so RCV-IRV eliminates C and the ballot moves to A. That gives A a majority against B. [See how center squeeze works](SPATIAL.md#a-small-example-of-center-squeeze).

[![Play both counts. C wins STAR 3–2. C’s ballot moves to A, who wins RCV-IRV 3–2.](docs/comparisons/strict-stars-3-5-8.svg)](STAR_IRV.md?candidates=3&voters=5&trial=8#replay)

[Trial 8](STAR_IRV.md?candidates=3&voters=5&trial=8#finder) · [BetterVoting · BV2319](https://bettervoting.com/hmb9bj/results) · [Full tabulation](docs/cases_tabulated/bv2319_hmb9bj_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-3-5-8_tabulated.txt)

### 3. A majority misses the STAR runoff

**RCV-IRV elects A immediately.** Three voters put A first. All three give A just three stars and the other two give A zero. With nine stars, A finishes behind B (11) and C (10). **STAR elects B** over C, 3–2. A wins the first-choice and head-to-head tests. B leads in total stars. [What does the majority criterion test?](CRITERIA.md)

[![Play both counts. B wins STAR 3–2. A wins RCV-IRV with three first choices.](docs/comparisons/strict-stars-3-5-182.svg)](STAR_IRV.md?candidates=3&voters=5&trial=182#replay)

[Trial 182](STAR_IRV.md?candidates=3&voters=5&trial=182#finder) · [BetterVoting · BV2320](https://bettervoting.com/y8mtpb/results) · [Full tabulation](docs/cases_tabulated/bv2320_y8mtpb_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-3-5-182_tabulated.txt)

### 4. Every candidate loses a matchup

**STAR elects B. RCV-IRV elects C.** B leads with 14 stars and beats A 3–2. B and C each start with two first choices. A’s single ballot moves to C, who beats B 3–2. A beats C 3–2 in a separate comparison. This is a cycle. B leads on stars and C wins the comparison between the two winners. Neither beats every rival.

[![Play both counts. B wins STAR 3–2. A’s ballot moves to C, who wins RCV-IRV 3–2.](docs/comparisons/strict-stars-3-5-5.svg)](STAR_IRV.md?candidates=3&voters=5&trial=5#replay)

[Trial 5](STAR_IRV.md?candidates=3&voters=5&trial=5#finder) · [BetterVoting · BV2321](https://bettervoting.com/8w38g2/results) · [Full tabulation](docs/cases_tabulated/bv2321_8w38g2_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-3-5-5_tabulated.txt)

## Equal stars

Choose **Voters on a line** in the finder to [replay a spatial election](STAR_IRV.md?candidates=7&voters=101&model=spatial#replay). A voter ranks by distance before rounding to stars. The head-to-head and Schulze filters use the original stars. The report also checks the distance ranking.

A voter gives **A 5, B 4, C 5**. That tells us **A = C > B**. [STAR keeps both fives](https://www.starvoting.org/faq). If A and C meet in the runoff, this ballot counts as equal support. Neither gets a preference vote. If A and B meet, it counts for A.

RCV-IRV here requires one complete ranking per voter. Both **A > C > B** and **C > A > B** fit the scores. The ballot alone cannot tell us which one to use.

- **Distinct stars** is the default. Draw scores from 0 through 5 without replacement on each ballot. Sort from highest to lowest, including zero. No ordering is added.
- **Ties · left to right** draws each score independently. It puts the earlier column first within each equal-score group, including zeroes. This can favor earlier names. [Try three, seven or ten candidates](TIED_SCORES.md) and see what the order changes.
- **Ties · seeded order** uses the same scores as left to right. After drawing all the scores, Rust shuffles the candidate list separately for each voter using the same seeded generator. It then sorts by descending score, keeping the shuffled order only within ties, including tied zeroes. The seed (42), trial number, field size and voter count reproduce every step. The table marks each assumed ranking. Choosing A first on every tie would systematically favor A.
- **Check the assumption.** When there are at most 4,096 combinations, the report runs RCV-IRV for every way to order the tied groups, independently on each ballot. It counts wins and unresolved outcomes. Above that limit it compares just the two named rules on the same ballots. These counts describe possible orders. They cannot tell us how voters would actually rank the candidates.

The [general simulator](SIMULATE.md) also offers scores with ties and **no** added ranking. It excludes an ambiguous election from a strict RCV-IRV comparison. The [spatial model](SPATIAL.md) has separate information about voter distances and uses that order before rounding scores. A tie between two scores on one ballot is different from a tie for last place in an election. The latter still stops the RCV-IRV count here.

### 5. One tied ballot changes the winner

**STAR elects A over B, 3–2.** The voter with 5, 4, 5 favors A over B either way. The seeded ranking puts C first, so RCV-IRV starts A 1, B 2, C 2. A drops out and C wins 3–2. Put A above C instead and C drops out. A wins 3–2. **The disagreement depends entirely on that one assumption.** The original scores favor A over C by 19 stars to 13 and by three preferences to one, with one equal.

[![Play both counts. A wins STAR over B. A’s ballot moves to C, who wins RCV-IRV.](docs/comparisons/seeded-stars-3-5-116.svg)](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=116#replay)

[Trial 116](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=116#finder) · [BetterVoting · BV2322](https://bettervoting.com/qgbbk3/results) · [Full tabulation](docs/cases_tabulated/bv2322_qgbbk3_tabulated.txt) · [Simulation report](docs/comparisons/seeded-stars-3-5-116_tabulated.txt)

### 6. One tied ballot leaves the winner unchanged

**STAR elects C. RCV-IRV elects A under both possible orders.** The voter with 5, 3, 3 puts A first. A stays in the race, so that ballot stays with A. C and A tie at 15 stars. C wins their runoff 3–2. A starts with more first choices and beats B 3–2 after C drops out. **C has the edge against A, yet nobody beats every rival.** On the original scores C and B tie 2–2 with one equal.

[![Play both counts. C beats A in the STAR runoff. C’s ballot moves to A in RCV-IRV.](docs/comparisons/seeded-stars-3-5-99.svg)](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=99#replay)

[Trial 99](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=99#finder) · [BetterVoting · BV2323](https://bettervoting.com/txd83f/results) · [Full tabulation](docs/cases_tabulated/bv2323_txd83f_tabulated.txt) · [Simulation report](docs/comparisons/seeded-stars-3-5-99_tabulated.txt)

### 7. Two tied ballots create a first-choice majority

B leads A by 18 stars to 15. **STAR elects A** by two preferences to one, with two equal-support ballots. Both of those voters gave A and B the same top score. The seeded rankings put B first on both, giving **B three first choices and the RCV-IRV win**. Of the four ways to order those two ties, only that one elects B. The other three elect A. **B leads on total stars. A beats every rival on expressed preferences.** The first-choice majority for B depends on the assumed order.

[![Play both counts. A beats B by 2–1 with two equal. B wins three first choices after the ties are ordered.](docs/comparisons/seeded-stars-3-5-16.svg)](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=16#replay)

[Trial 16](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=16#finder) · [BetterVoting · BV2324](https://bettervoting.com/vbdjwp/results) · [Full tabulation](docs/cases_tabulated/bv2324_vbdjwp_tabulated.txt) · [Simulation report](docs/comparisons/seeded-stars-3-5-16_tabulated.txt)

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

[Compare 3–10 candidates on one chart](CANDIDATE_COUNT.md#chart). Change the number of voters and see which elections drop out.

**It depends on how many voters there are.** Each setting below uses 10,000 synthetic elections with distinct scores and seed 42. “Found” counts disagreements. “Decided” counts all elections with two clear winners, including agreements.

| Candidates | 5 voters · found | Decided | 101 voters · found | Decided |
| ---: | ---: | ---: | ---: | ---: |
| 3 | 599 | 9,987 | 770 | 9,334 |
| 4 | 668 | 7,622 | 1,208 | 8,151 |
| 5 | 7 | 2,788 | 1,311 | 6,756 |
| 6 | 8 | 2,108 | 1,345 | 5,415 |

With 101 voters, larger fields produced more examples in this run. With five voters, **four candidates** produced the most. Several candidates can tie at zero first choices. If nobody has a majority, a tie for last place stops this version of RCV-IRV. With two candidates and distinct scores both methods use the same head-to-head vote. Six is the largest field where everyone can receive a different whole-star score. See [how to report all 325 pairs with 26 candidates](REPORTING.md#large-fields).

[Try five voters](SIMULATE.md?event=different&a=0&b=1&model=strict-stars&candidates=3&voters=5&trials=10000&seed=42#simulator) · [Try 101 voters](SIMULATE.md?event=different&a=0&b=1&model=strict-stars&candidates=6&voters=101&trials=10000&seed=42#simulator) · [Include Ranked Robin](FIND.md?mode=star-irv&size=3-5#finder) · [Back to the generator](#finder)
