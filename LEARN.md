# Start here: what can a simulation teach?

**No installation and no maths background needed.** This page explains what Election Search is for, the science behind its numbers and the questions worth asking next. You can [run a simulation in your browser](SIMULATE.md) while you read.

## What is this project for?

A voting method is a rule for turning ballots into a winner. Different rules can turn **the same ballots** into **different winners**. Election Search makes up voters, counts their ballots under five rules, then asks two questions.

1. **Can it happen?** Find a small election where something surprising occurs, such as the candidate with the most stars losing. Print the ballots so anyone can check the count by hand.
2. **How often does it happen?** Repeat the experiment thousands or millions of times with fresh made-up voters and count how often the surprise occurs.

The main subject is **[STAR Voting](https://www.starvoting.org/)**, a score-based method with a runoff. The other four methods are there to compare against it.

| Method | The ballot | How the winner is found |
| --- | --- | --- |
| **STAR Voting** | Give each candidate 0 to 5 stars | Add up the stars. The two highest go to an automatic runoff. Each ballot counts for the finalist it scored higher. |
| Approval | Mark every candidate you approve of | Most approvals wins. Here a score of 3 stars or more counts as approval. |
| Plurality | Pick one candidate | Most votes wins. Here each voter’s highest score counts as their pick. |
| [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) | Rank the candidates | Count first choices. Eliminate the last candidate and move those ballots to their next choice. Repeat until someone has a majority. |
| Ranked Robin | Rank the candidates | Compare every pair of candidates. Whoever wins the most one-on-one matchups wins. |

**[Score voting](https://en.wikipedia.org/wiki/Score_voting)** is STAR without the runoff: the highest star total wins. Election Search reports the star totals for every STAR count, so you can see when the runoff overturns the **star leader**.

### A three-voter example

| Voter | Almond | Brownie | Cocoa |
| --- | ---: | ---: | ---: |
| 1 | 5 | 1 | 2 |
| 2 | 4 | 5 | 0 |
| 3 | 4 | 5 | 0 |
| **Total stars** | **13** | **11** | **2** |

Almond leads with 13 stars, so Score voting would elect Almond. STAR sends Almond and Brownie to the runoff. Voters 2 and 3 score Brownie higher, so **Brownie wins the runoff 2–1**. Neither answer is a mistake. The two rules value different things: total enthusiasm, or what most voters prefer between the top two. [Read the full example](EXAMPLES.md#runoff-reversal).

## Why simulate elections at all?

Real elections are scarce, and each one happens only once. We can never rerun an election with the same voters under another rule. Real ballot records are also rarely published in full.

A simulation works like a wind tunnel. We build a model, here a population of invented voters, and test every rule on **exactly the same ballots**. Any difference in the winner then comes from the rule alone. Repeating this with random inputs is called a [Monte Carlo method](https://en.wikipedia.org/wiki/Monte_Carlo_method).

The trade-off is that a wind tunnel is not the sky. Everything a simulation says is true **for its model**. The next section explains what that means.

## The science behind the numbers

### A model is an assumption

Our standard voters are deliberately simple. Picture six cards marked 0 to 5 stars. Each voter shuffles the cards and deals one to each candidate. Every voter does this independently, and every way of dealing is equally likely. Researchers call the ranking version of this model **[impartial culture](https://en.wikipedia.org/wiki/Impartial_culture)**.

Real voters are not like that. They belong to parties, share views and cluster around popular candidates. Studies that fit models to real ballots usually find surprising outcomes such as voting cycles much rarer than impartial culture predicts. So read our rates as a **stress test** of the rules, not as a forecast for any city or country. [Compare other voter models](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html).

Election Search also has a **spatial model** for comparison. Voters and candidates stand on a left–right line, and each voter prefers nearer candidates. [Voters on a line](SPATIAL.md) uses it to answer the lead research question below.

### One example is not a frequency

Finding one election where the star leader loses proves that it **can** happen. It says nothing about how **often**. A frequency needs three things: a model to draw voters from, many independent draws, and a clear count of which elections qualify.

### Watch the denominator

In 1,000 simulated elections with 17 voters and three candidates, STAR’s runoff overturned the star leader **165 times**. But the result is 165 out of **947**, not out of 1,000. In 53 elections two candidates tied for the most stars, so there was no single leader to overturn. Those elections leave the denominator. Every rate on this site states its numerator, its denominator and the reasons for leaving elections out.

### More elections, smaller error

A simulation is a sample, like a poll. A different sample gives a slightly different answer. The **95% interval** shows the range of rates consistent with what we saw. We use the [Wilson score interval](https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval#Wilson_score_interval), which behaves well even for rates near 0%.

Here is the same STAR question with seed 42 and more and more elections.

| Elections | Star leader overturned | Rate | 95% interval |
| ---: | ---: | ---: | --- |
| 100 | 15 of 91 | 16.48% | 10.25% to 25.43% |
| 1,000 | 165 of 947 | 17.42% | 15.14% to 19.97% |
| 10,000 | 1,629 of 9,432 | 17.27% | 16.52% to 18.05% |
| 100,000 | 16,645 of 94,739 | 17.57% | 17.33% to 17.81% |

The estimate settles down as the sample grows. This is the [law of large numbers](https://en.wikipedia.org/wiki/Law_of_large_numbers). Each tenfold increase makes the interval about three times narrower, because the error shrinks with the square root of the sample size.

### A seed makes a run repeatable

Computers make “random” numbers with a formula that starts from a number called the **seed**. The same seed always produces the same voters, so anyone can repeat a run exactly. A different seed gives a fresh, independent sample. These are five runs of 1,000 elections with different seeds.

| Seed | Rate | 95% interval |
| ---: | ---: | --- |
| 1,000,000 | 18.10% | 15.77% to 20.70% |
| 2,000,000 | 19.77% | 17.35% to 22.43% |
| 3,000,000 | 16.51% | 14.29% to 19.00% |
| 4,000,000 | 16.77% | 14.54% to 19.28% |
| 5,000,000 | 18.10% | 15.77% to 20.68% |

The answers scatter between 16.5% and 19.8%. All five intervals contain 17.57%, the much more precise 100,000-election estimate. Roughly one run in 20 will miss the true rate. That is what “95%” means. [Try it yourself](SIMULATE.md#simulator) with the **Run again with a new seed** button.

### Check the simulator against known answers

How do we know the program counts correctly? We test it against answers worked out by mathematics instead of by sampling.

**Exact counting.** With three candidates and 17 voters there are 6¹⁷, about 16.9 trillion, equally likely ways for the voters to rank the candidates. Too many to count one by one, but they fall into only 26,334 groups. The [exact calculation](RANKED.md) counts each group once and multiplies by its size. It finds that RCV-IRV and Ranked Robin disagree in **6.69%** of decided elections. The simulation gives 6.58% (6.08% to 7.12%) from 10,000 elections and **6.68%** from 100,000. The exact answer lies inside both intervals.

**A result from 1952.** Sometimes no candidate beats every rival one-on-one. A beats B, B beats C and C beats A. This is a [Condorcet cycle](https://en.wikipedia.org/wiki/Condorcet_paradox#Likelihood). For three candidates under impartial culture, mathematicians showed that cycles occur in exactly 1 of 18 elections with three voters, and in **8.77%** as the electorate grows very large. Our simulator, with 100,000 elections at each size:

| Voters | Elections with a cycle | Known answer |
| ---: | ---: | ---: |
| 3 | 5.54% | 5.56% (1 in 18) |
| 17 | 8.22% | — |
| 101 | 8.73% | — |
| 1,001 | 8.74% | 8.77% in the limit |

Agreement with known results does not prove the program is bug-free. It makes a hidden counting error much less likely. The project also checks each method against an [independent Python count](PILOT.md#check-a-run) and the [STAR Voting Library’s worked cases](CASES.md).

### Why ties are reported, not flipped

Real election law often settles a final tie by drawing lots. A simulation could flip a coin too, but then part of every rate would come from coin flips instead of the voting rule. Election Search runs each method’s own tiebreak steps. If a tie survives, it stops and reports it. You can then decide whether to include those elections.

## What simulations can and cannot tell you

| Simulations can… | Simulations cannot… |
| --- | --- |
| Show that a surprising result is possible, with ballots you can check | Say how often it happens in real public elections |
| Compare rules fairly on the same voters | Say which rule is best. That depends on what you value |
| Show how a rate changes with the number of candidates, voters or tie rules | Predict how real people would fill in a new kind of ballot |
| Test whether software counts correctly | Replace a pilot election with real voters |

## Beyond accuracy: what an election office needs

Picking a method also involves practical questions. Can each polling place count locally and send a small summary that adds up centrally? This property is called [precinct summability](https://en.wikipedia.org/wiki/Summability_criterion). It makes counting faster and audits easier.

| Method | What each precinct reports | Adds up centrally? | Explained in one sentence |
| --- | --- | --- | --- |
| **STAR Voting** | Star totals, plus how many voters preferred each candidate over each other one | Yes | Add the stars. The top two go to a runoff, won by whoever more voters scored higher. |
| Score voting | Star totals | Yes | Most stars wins. |
| Approval | Approval totals | Yes | Most approvals wins. |
| Plurality | Vote totals | Yes | Most votes wins. |
| Ranked Robin | How many voters preferred each candidate over each other one | Yes | Whoever wins the most one-on-one matchups wins. |
| [Schulze](https://en.wikipedia.org/wiki/Schulze_method) | Same pairwise table | Yes | Hard to explain without strongest-path diagrams. |
| RCV-IRV | Every ballot, or a count of every distinct ranking | No | Eliminate the last candidate and transfer ballots until someone has a majority. |

RCV-IRV is not summable because the transfers depend on which candidates are eliminated, and that is only known once all ballots are combined. STAR’s pairwise table grows with the square of the number of candidates. With six candidates that is 30 numbers per precinct.

### Which criteria can a simulation measure?

The [Equal Vote Coalition](https://www.starvoting.org/), which promotes STAR, judges methods on five goals: equality, honesty, accuracy, expressiveness and simplicity. They come from an advocacy group, so treat them as one framework among several. Some of them can be measured, and a measurement applies to every method alike.

| Goal | A question a simulation can answer | Status here |
| --- | --- | --- |
| Accuracy | How often does each method elect the [Condorcet winner](https://en.wikipedia.org/wiki/Condorcet_winner_criterion), the candidate who beats every rival one-on-one? | Measured: `--event condorcet-miss`, also for [voters on a line](SPATIAL.md) |
| Honesty | How often can one voter gain by exaggerating, and how often does it backfire? | First experiment in [Strategy](STRATEGY.md) |
| Spoilers | How often does removing a losing candidate change the winner? | Measured: `--event removal` |
| Equality, in part | Does ranking a candidate higher ever make them lose? | Measured for RCV-IRV: [Monotonicity](MONOTONICITY.md) |
| Expressiveness and simplicity | How do real voters use the ballot? Is the count easy to audit? | Needs real voters and election offices, not simulation |

With 17 voters, three candidates and 10,000 uniform elections, the methods missed an existing Condorcet winner this often: STAR **0.91%**, RCV-IRV **2.75%**, Ranked Robin **0%** (it always elects one by design), Plurality **12.95%** and Approval **22.50%**. Approval’s rate depends heavily on the 3-star cutoff and on uniform voters. The denominators differ because each method leaves out its own unresolved ties. Voters on a line change the picture: with 101 voters and three candidates, RCV-IRV misses **33.90%** (33,463 of 98,703) and STAR **4.02%** (3,986 of 99,196). [See why](SPATIAL.md#why-the-methods-miss).

## Research questions worth asking

**Lead question.** *Under a one-dimensional spatial voter model rather than the uniform one, how often does each method fail to elect the Condorcet winner, and how does that failure rate grow as the field goes from 3 to 10 or more candidates?* In a [spatial model](https://en.wikipedia.org/wiki/Spatial_model_of_voting) voters and candidates sit on a left–right line and voters prefer nearby candidates. The hypothesis is that RCV-IRV’s rate rises sharply through [center squeeze](https://en.wikipedia.org/wiki/Center_squeeze), where a broadly liked middle candidate is eliminated early, while STAR and Ranked Robin stay close to zero.

**Answered in [Voters on a line](SPATIAL.md).** With 101 voters and 100,000 elections at each size, RCV-IRV’s rate rises from 33.90% with three candidates to 69.40% with ten. Ranked Robin never misses. STAR does not stay near zero: it misses 4.02% with three candidates and 32.30% with ten. Most of STAR’s misses are lost runoffs, and in those runoffs about 60% of ballots give both finalists equal stars. Every rate on that page shows its count, interval and exclusions.

Other questions, STAR first:

1. **When does STAR’s runoff overturn the star leader, and who is better off?** Under uniform voters it happens in about 17.6% of three-candidate elections. Does the rate fall under realistic voters? When it happens, how much average satisfaction is gained or lost? This needs voter satisfaction modeled separately from the ballots, as in the [VSE comparison](VSE.md).
2. **Does STAR reward honest scores?** Compare honest ballots with exaggerated ones (only 0s and 5s) in STAR, Score voting and Approval. Count how often one voter gains and how often it backfires.
3. **How often do STAR’s tiebreak steps matter?** Compare odd and even numbers of voters, and voters who use the full 0–5 scale with voters who mostly give 0 or 5.
4. **How often does a spoiler change the STAR winner?** Remove each losing candidate in turn and recount. Compare with RCV-IRV and Plurality.
5. **Add Score voting as a sixth method.** Today the star leader is reported inside the STAR count. A separate method would let every comparison include it.

## Try it two ways

| | [In your browser](SIMULATE.md) | [With the Rust library](README.md) |
| --- | --- | --- |
| Setup | None | Install Rust, then `cargo run` |
| Size | 3–10 candidates (6 with distinct scores), up to 1,001 voters and 10,000 elections | Up to 26 candidates (6 with distinct scores), 100,000 voters and 10,000,000 elections |
| Exact answers | Reference line for RCV-IRV vs. Ranked Robin | Full `exact` report with printed examples |
| Saving | A shareable link | A JSON report you can `replay` and check |

Both use **the same Rust code**. The website runs it compiled to [WebAssembly](https://en.wikipedia.org/wiki/WebAssembly), which runs at close to native speed, and the automated checks confirm that the browser and the command line give identical results. The browser stays small so the page answers within a second or two. Use Rust for long runs, large fields and saved evidence.

## Words used on this site

| Term | Meaning |
| --- | --- |
| Profile | All the ballots in one election. |
| Synthetic election | An election with computer-generated ballots. No real voter is involved. |
| Model | The rule for inventing voters, such as uniform random scores. |
| Trial | One simulated election. Trials are numbered from 1. |
| Seed | The starting number for the random generator. The same seed gives the same voters. |
| Eligible | An election that qualifies for a question, for example one with a single star leader. |
| 95% interval | The range of rates consistent with a sample. About 1 run in 20 misses the true rate. |
| Exact count | An answer found by counting every possible election instead of sampling. |
| Star leader | The candidate with the most stars, which is the Score voting winner. |
| Runoff reversal | STAR elects a finalist other than the star leader. |
| Condorcet winner | A candidate who beats every rival one-on-one. Sometimes there is none. |
| Condorcet cycle | A beats B, B beats C and C beats A. |
| Spatial model | Voters and candidates stand on a line, and voters prefer nearer candidates. |
| Median voter | The voter with as many voters to their left as to their right. |
| Center squeeze | A broadly liked middle candidate is eliminated early for lack of first choices. |
| Spoiler | A losing candidate whose presence changes who wins. |
| Monotonicity | Ranking or scoring a candidate higher should never make them lose. |
| Tiebreak | A rule’s own steps for settling a tie, such as STAR comparing five-star ratings. |
| Lot | A random draw or published order used when every tiebreak step fails. Election Search stops instead. |

[Run a simulation](SIMULATE.md) · [Compare five methods on 30,000 elections](PILOT.md) · [Worked examples](EXAMPLES.md)
