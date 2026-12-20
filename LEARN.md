# What can an election simulation teach?

**Start with three ballots.** This page explains what Election Search is for, the science behind its numbers and the questions worth asking next. You can [run a simulation in your browser](SIMULATE.md) while you read.

## What is this project for?

A voting method is a rule for turning ballots into a winner. Different rules can turn **the same ballots** into **different winners**. Election Search makes up voters, counts their ballots under five rules, then asks two questions.

1. **Can it happen?** Find a small election where something surprising occurs, such as the candidate with the most stars losing. Print the ballots so anyone can check the count by hand.
2. **How often does it happen?** Repeat the experiment thousands or millions of times with fresh made-up voters and count how often the surprise occurs.

Our starting point is **[STAR Voting](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html)**. STAR stands for Score Then Automatic Runoff.

[STAR Voting website](https://www.starvoting.org/) · [Equal Vote Coalition](https://www.equalvote.org/) · [Run a poll on BetterVoting](https://bettervoting.com/)

Here is how all five methods handle the same voters.

| Method | The ballot | How the winner is found |
| --- | --- | --- |
| **STAR Voting** | Give each candidate 0 to 5 stars | Add up the stars. The two highest go to an automatic runoff. Each ballot counts for the finalist it scored higher. |
| [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) | Mark every candidate you approve of | The candidate with the most approvals wins. Here a score of 3 stars or more counts as approval. |
| [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) | Pick one candidate | The candidate with the most votes wins. Here each voter’s highest score counts as their pick. |
| [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) | Rank the candidates | Count first choices. Eliminate the last candidate and move those ballots to their next choice. Continue until someone wins a majority of active votes. An unresolved elimination tie stops this study’s count. |
| [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) | Rank the candidates | Compare every pair. Give one point for a win and half for a tie. The highest total wins, with margins used to break ties here. |

**[Score voting](https://en.wikipedia.org/wiki/Score_voting)** elects the candidate with the highest star total. STAR adds a runoff. Election Search reports the star totals for every STAR count, so you can see when the runoff overturns the **star leader**.

### A three-voter example

| Voter | Almond | Brownie | Cocoa |
| --- | ---: | ---: | ---: |
| 1 | 5 | 1 | 2 |
| 2 | 4 | 5 | 0 |
| 3 | 4 | 5 | 0 |
| **Total stars** | **13** | **11** | **2** |

Almond leads with 13 stars, so Score voting would elect Almond. STAR sends Almond and Brownie to the runoff. Voters 2 and 3 score Brownie higher, so **Brownie wins the runoff 2–1**. Almond’s four-star lead on the first ballot matters for the total. In the runoff, that ballot gives Almond one vote. [Follow the runoff](EXAMPLES.md#runoff-reversal).

[BetterVoting · BV2312](https://bettervoting.com/wf9729/results) · [Full tabulation](docs/cases_tabulated/bv2312_wf9729_tabulated.txt)

## Why simulate elections at all?

Imagine repeating the Almond election with 17 voters. How often would the runoff change the result? A [Monte Carlo simulation](https://en.wikipedia.org/wiki/Monte_Carlo_method) generates many elections and counts how often the event occurs.

In each trial we keep the same voters. We derive each method’s ballots using stated rules, such as treating three or more stars as an approval. The assumptions matter. A ballot with rankings alone leaves many possible scores. [See the difference with nine voters](SCORES.md#what-if-only-the-rankings-survived).

## The science behind the numbers

### A model is an assumption

Our standard voters are deliberately simple. Picture six cards marked 0 to 5 stars. Each voter shuffles the cards and deals one to each candidate. Every voter does this independently, and every way of dealing is equally likely. Researchers call the ranking version of this model **[impartial culture](https://en.wikipedia.org/wiki/Impartial_culture)**.

Real voters may share opinions or cluster around popular candidates. The uniform model lets us test the counting rules under controlled conditions. Its percentages apply to these invented voters. [Compare other voter models](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html).

Election Search also has a **spatial model** for comparison. Voters and candidates stand on a left–right line, and each voter prefers nearer candidates. [Voters on a line](SPATIAL.md) uses it to answer a [research question](#research-questions-worth-asking) below.

For realistic electorates, the simulator starts with **voters in groups on a map**. Voters form groups on two issues and prefer nearer candidates. Majority cycles then occur, but rarely, as in real elections. [Voter models](MODELS.md) compares all eight models and states the rules.

### One example is not a frequency

Finding one election where the star leader loses proves that it **can** happen. It says nothing about how **often**. To estimate a frequency, choose a voter model, draw many samples and say which elections qualify.

### Watch the denominator

In 1,000 simulated elections with 17 voters and three candidates, STAR’s runoff overturned the star leader **165 times**. But the result is 165 out of **947**, not out of 1,000. In 53 elections two candidates tied for the most stars, so there was no single leader to overturn. Those elections leave the denominator. In other runs, a tied runoff or an unresolved tiebreak can also take an election out of the calculation. [Repeat this run](SIMULATE.md?event=reversal&model=strict-stars&trials=1000&seed=42#simulator).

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

A **seed** is the starting number for the random generator. The same settings and seed reproduce the same voters. This generator adds the trial number to the seed. Two 1,000-election runs with seeds 42 and 43 therefore share **999 elections**. For fresh samples, space the seeds at least one run length apart. Here are five runs of 1,000 elections each.

| Seed | Rate | 95% interval |
| ---: | ---: | --- |
| 1,000,000 | 18.10% | 15.77% to 20.70% |
| 2,000,000 | 19.77% | 17.35% to 22.43% |
| 3,000,000 | 16.51% | 14.29% to 19.00% |
| 4,000,000 | 16.77% | 14.54% to 19.28% |
| 5,000,000 | 18.10% | 15.77% to 20.68% |

The answers scatter between 16.5% and 19.8%. All five intervals contain 17.57%, the much more precise 100,000-election estimate. Over many independent samples of a fixed size, the Wilson interval aims to include the model’s true rate about 95% of the time. It cannot tell us how realistic the model is. [Try it yourself](SIMULATE.md?event=reversal&model=strict-stars&trials=1000&seed=42#simulator) with the **Run again with a new seed** button.

### Check the simulator against known answers

How do we know the program counts correctly? We test it against answers worked out by mathematics instead of by sampling.

**Exact counting.** With three candidates and 17 voters there are 6¹⁷, about 16.9 trillion, equally likely ways for the voters to rank the candidates. They fall into 26,334 groups. The [exact calculation](RANKED.md) counts each group once and multiplies by its size. RCV-IRV and Ranked Robin disagree in **6.69%** of elections where both decide a winner. With seed 42 and distinct stars, [10,000 trials](SIMULATE.md?event=different&a=1&b=2&model=strict-stars&trials=10000#simulator) give 575 of 8,734 (6.58%). At 100,000 trials the result is 5,817 of 87,138 (6.68%).

[Generating rankings directly](SIMULATE.md?event=different&a=1&b=2&model=rankings&trials=10000#simulator) gives 596 of 8,716 (6.84%) at 10,000 trials. Both models assign each of the six rankings the same probability. They use the random numbers differently, so the same seed produces different samples.

**A check using cycles.** Suppose A beats B, B beats C and C beats A. That is a [Condorcet cycle](https://en.wikipedia.org/wiki/Condorcet_paradox#Likelihood). With three candidates, strict rankings and an odd number of voters, a cycle is exactly the case where Ranked Robin needs a tiebreak. Everyone wins one matchup. For three voters, 12 of 216 equally likely elections have a cycle. The probability approaches **8.77%** as the odd electorate grows.

We used 100,000 trials at each size, seed 42 and distinct stars. [Try a smaller run](SIMULATE.md?event=tie&a=2&model=strict-stars&trials=10000&voters=3#simulator) or repeat a row with `cargo run --release -- simulate --event tie --method rr --model strict-stars --voters 3 --trials 100000 --examples 0`.

| Voters | Elections with a cycle | Known answer |
| ---: | ---: | ---: |
| 3 | 5.54% | 5.56% (1 in 18) |
| 17 | 8.22% | — |
| 101 | 8.73% | — |
| 1,001 | 8.74% | 8.77% in the limit |

Agreement with known results does not prove the program is bug-free. It makes a hidden counting error much less likely. The project also checks each method against an [independent Python count](PILOT.md#check-a-run) and the [STAR Voting Library’s worked cases](CASES.md).

### How ties affect the result

The simulator records each method’s numerical tiebreaks. If a draw is needed, it leaves the winner unresolved. A question about winners excludes those elections. A question about the need for a tiebreak includes them. [Compare the two ways of reporting disagreements](RANKED.md#what-went-into-the-denominator).

## What simulations can and cannot tell you

| Simulations can… | Simulations cannot… |
| --- | --- |
| Show that a surprising result is possible, with ballots you can check | Say how often it happens in real public elections |
| Compare rules fairly on the same voters | Say which rule is best. That depends on what you value |
| Show how a rate changes with the number of candidates, voters or tie rules | Predict how real people would fill in a new kind of ballot |
| Test whether software counts correctly | Replace a pilot election with real voters |

## Can precincts add up their counts?

Can each precinct send a compact summary that can be added to the others to determine the winner? This property is called [precinct summability](https://electowiki.org/wiki/Summability_criterion). For the rules tested here, we must also keep the numbers used in tiebreaks.

| Method | What each precinct can report |
| --- | --- |
| **STAR Voting** | Total stars, number of voters who gave each candidate five stars and the two preference counts for each pair of candidates. |
| Score voting | Total stars per candidate. |
| Approval | Approval count per candidate. |
| Plurality | First-choice count per candidate. |
| Ranked Robin | Both preference counts for each pair. These give wins, ties and margins. |
| RCV-IRV | First choices alone cannot predict the transfers. Officials can retain rankings locally and report new totals after each elimination, or combine ballot records or counts of each distinct ranking. |

With six candidates, STAR needs 30 directional pair counts plus six star totals and six five-star counts for these rules. RCV-IRV can require up to 720 different complete orders with six candidates. That number grows factorially, so it lacks the same compact, one-step summary. Local counting and the work of auditing the count are separate questions.

### Which criteria can a simulation measure?

The [Equal Vote Coalition](https://www.equalvote.org/criteria) suggests [five goals for evaluating voting methods](PILLARS.md). Each calls for a different test.

| Goal | What we can check |
| --- | --- |
| Equality | [Can opposite ballots cancel](PILLARS.md#can-opposite-ballots-cancel), even when a tiebreak matters? |
| Honesty | [How often does changing one ballot help or backfire](STRATEGY.md) under a particular strategy? |
| Accuracy | [How often does a method miss a candidate who beats every rival](SIMULATE.md?event=condorcet-miss&a=0#simulator)? [Voters on a line](SPATIAL.md) asks again with spatial voters. [Voter satisfaction](VSE.md) measures something different. |
| Expressiveness | [Which preferences can a ballot express](PILLARS.md#what-can-a-ballot-say)? We can count the options directly. |
| Simplicity | [Can people mark, understand and check ballots](PILLARS.md#who-finds-it-simple)? A timing test of counting software alone cannot answer this. |

Two more questions change one part of an election at a time. [Monotonicity](MONOTONICITY.md) asks whether moving a winner up can hurt them. [Spoiler tests](SPLIT.md) ask whether removing a loser changes the result.

In [10,000 trials with 17 voters, three candidates and distinct stars](CRITERIA.md#what-the-pilot-found), STAR missed an existing Condorcet winner **84 of 9,216 times (0.91%)**. RCV-IRV missed 227 of 8,257 (2.75%), Ranked Robin 0 of 9,216, Plurality 985 of 7,605 (12.95%) and Approval 1,736 of 7,715 (22.50%). Approval’s rate depends heavily on the 3-star cutoff and on uniform voters. The denominators differ because each method leaves out its own unresolved ties. The [spatial study](SPATIAL.md#compared-with-uniform-voters) holds the electorate size at 101 when comparing the two models.

## Research questions worth asking

**What happens when voters share preferences?** In a [spatial model](https://en.wikipedia.org/wiki/Spatial_model_of_voting), voters and candidates sit on a left–right line and voters prefer nearby candidates. How often does each method miss a Condorcet winner as more candidates enter? The hypothesis was that RCV-IRV’s rate rises through [center squeeze](SPLIT.md#can-a-spoiler-still-occur-in-rcv-irv), while STAR and Ranked Robin stay close to zero.

**Answered in [Voters on a line](SPATIAL.md),** which also states the rule for turning distances into stars. With 101 voters, RCV-IRV missed the Condorcet winner in 33.90% of decided three-candidate elections and 69.40% with ten candidates. The corresponding STAR rates were 4.02% and 32.30%. Ranked Robin always elected that candidate. [Check the counts and exclusions](SPATIAL.md#full-counts). With ten candidates, last-place ties stopped 81,682 of the 100,000 RCV-IRV counts.

1. **When does STAR’s runoff overturn the star leader, and who is better off?** Under uniform voters it happens in about 17.6% of three-candidate elections. Does the rate fall under realistic voters? When it happens, how much average satisfaction is gained or lost? This needs voter satisfaction modeled separately from the ballots, as in the [VSE comparison](VSE.md).
2. **Does STAR reward honest scores?** Compare honest ballots with exaggerated ones (only 0s and 5s) in STAR, Score voting and Approval. Count how often one voter gains and how often it backfires.
3. **How often do STAR’s tiebreak steps matter?** Compare odd and even numbers of voters, and voters who use the full 0–5 scale with voters who mostly give 0 or 5.
4. **How often does a spoiler change the STAR winner?** Remove each losing candidate in turn and recount. Compare with RCV-IRV and Plurality.
5. **Add Score voting as a sixth method.** Today the star leader is reported inside the STAR count. A separate method would let every comparison include it.

## Try it two ways

| | [In your browser](SIMULATE.md) | [With the Rust library](README.md) |
| --- | --- | --- |
| Setup | None | Install Rust, then `cargo run` |
| Size | 3 to 10 candidates (6 at most with distinct scores), up to 1,001 voters and 10,000 elections | Up to 26 candidates (6 with distinct scores), 100,000 voters and 10,000,000 elections |
| Exact answers | Reference line for RCV-IRV vs. Ranked Robin | Full `exact` report with printed examples |
| Saving | A shareable link | A JSON report you can `replay` and check |

Both use **the same Rust code**. The website runs it compiled to [WebAssembly](https://en.wikipedia.org/wiki/WebAssembly), which runs at close to native speed, and the automated checks confirm that the browser and the command line give identical results. Larger runs take longer. Use Rust for long runs, large fields and saved evidence.

## Words used on this site

Select a term to read an explanation or see a worked example in the STAR Voting Library.

| Term | Meaning |
| --- | --- |
| [Profile](https://masiarek.github.io/star-voting-library/07_Concepts/GLOSSARY.html#core-vocabulary:~:text=Preference%20profile%20%2F%20profile) | All the ballots in one election. |
| [Synthetic election](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html) | An election with computer-generated ballots. No real voter is involved. |
| [Model](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html#two-families-of-model) | The rule for inventing voters, such as uniform random scores. |
| [Trial](https://masiarek.github.io/star-voting-library/07_Concepts/topics/statistics_for_voting.html#7-expected-value-sampling-error-and-monte-carlo) | One simulated election. Trials are numbered from 1. |
| [Seed](https://masiarek.github.io/star-voting-library/07_Concepts/GLOSSARY.html#properties-criteria:~:text=Seed%20%28pseudo%2Drandom%29) | The starting number for the random generator. The same seed and settings give the same voters. |
| [Eligible](https://masiarek.github.io/star-voting-library/07_Concepts/topics/condorcet/condorcet_efficiency_measured.html#what-is-actually-being-measured) | An election that qualifies for a specific test. For a runoff reversal, we need a single star leader. |
| [95% interval](https://masiarek.github.io/star-voting-library/07_Concepts/topics/ties/how_often_condorcet_methods_tie.html#the-headline-at-a-public-election-electorate-confirmed) | A range around an estimated rate. Across many fresh samples, about 95% of these ranges should contain the model’s true rate. |
| [Exact count](https://masiarek.github.io/star-voting-library/07_Concepts/topics/election_simulation_models.html#a-correction-worth-flagging) | An answer found by counting every possible election instead of sampling. |
| [Star leader](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/properties_and_limits/STAR_three_winner_notions.html#the-three-notions) | A candidate with the highest total score. A sole leader wins Score voting but can lose the STAR runoff. |
| [Runoff reversal](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/runoff_overturns_leader/index.html) | The candidate with the most stars loses the STAR runoff to the other finalist. |
| [Condorcet winner](https://masiarek.github.io/star-voting-library/07_Concepts/topics/condorcet/index.html) | A candidate who beats every rival one-on-one. Sometimes there is none. |
| [Condorcet cycle](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/cycle_resolution.html#the-problem-majority-rule-can-eat-its-own-tail) | A beats B, B beats C and C beats A. |
| [Spatial model](https://masiarek.github.io/star-voting-library/07_Concepts/topics/spatial_voting_model.html#the-picture) | Voters prefer candidates closer to them. In our simulations, everyone has a position on a line or on a [two-issue map](MODELS.md). |
| [Median voter](https://masiarek.github.io/star-voting-library/07_Concepts/topics/spatial_voting_model.html#the-one-theorem-to-know-the-median-voter) | The voter in the middle when we line up an odd number of voters by position. |
| [Center squeeze](https://masiarek.github.io/star-voting-library/07_Concepts/topics/center_squeeze/index.html) | A broadly liked middle candidate is eliminated early for lack of first choices. |
| [Spoiler](https://masiarek.github.io/star-voting-library/07_Concepts/topics/spoiler_effect.html#what-it-is) | A losing candidate whose presence changes who wins. |
| [Monotonicity](https://masiarek.github.io/star-voting-library/07_Concepts/topics/monotonicity/index.html) | Raising a winner’s rank or score should never make them lose. Keep the other candidates in the same order or leave their scores unchanged. |
| [Tiebreak](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/tie_breaking.html#the-ladder-both-rounds) | A rule’s own steps for settling a tie, such as STAR comparing how many voters gave each tied candidate five stars. |
| [Lot](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/tie_breaking.html#the-lot-order-the-floor-of-both-ladders) | A random draw or published order used when every tiebreak step fails. Election Search stops instead. |

[Run a simulation](SIMULATE.md) · [Compare five methods on 30,000 elections](PILOT.md) · [Worked examples](EXAMPLES.md)
