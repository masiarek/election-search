# Run a simulation in your browser

Start with [STAR Voting](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html). How often does the runoff elect someone other than the candidate with the most stars? The first run uses 1,000 synthetic elections with 17 voters each. The voters form groups on a two-issue map, our [model for realistic electorates](MODELS.md). Change a setting to recalculate, then open an example to check the ballots.

[Find the next disagreement](FIND.md) · [How the simulation works](LEARN.md#the-science-behind-the-numbers) · [Seven experiments](#seven-experiments-to-try) · [Compare voting criteria](PILLARS.md)

The [online simulator](https://masiarek.github.io/election-search/simulate.html) counts ballots locally in your browser. It runs the [Rust client’s counting code](README.md) compiled to WebAssembly. Each run shows how to repeat it in Rust.

You can also test [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) (instant runoff voting), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html), [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) and [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html).

Try [three different winners](SIMULATE.md?event=three-winners&model=strict-stars&candidates=3&voters=5&trials=10000&seed=42#simulator) or [four candidates with decision tiebreaks excluded](SIMULATE.md?event=three-winners&model=strict-stars&candidates=4&voters=11&trials=10000&seed=42&plain=1#simulator). For ballots, transfers and Larry Hastings’s STAR report, [open the generator](FIND.md#finder).

[Compare just STAR and RCV-IRV](STAR_IRV.md) with three to ten candidates. [How equal scores become rankings](TIED_SCORES.md) explains why the finder switches to left-to-right order above six candidates and how to try a seeded order instead. The [worked examples](STAR_IRV.md#equal-stars) show when that changes the winner.

<!-- simulator -->

Try [moving a winner up](SIMULATE.md?event=upward&model=rankings&voters=17&seed=42&trials=1000#simulator) or [moving a loser down](SIMULATE.md?event=downward&model=rankings&voters=17&seed=42&trials=1000#simulator). Open a trial to compare the original and changed rankings. [Why can the result reverse?](MONOTONICITY.md)

## Seven experiments to try

Each link sets up the simulator and runs it. Predict the answer before you look.

### 1. Does STAR’s runoff matter?

[Set up experiment 1](SIMULATE.md?event=reversal&model=strict-stars&candidates=3&voters=17&trials=1000&seed=42#simulator). With 17 voters and three candidates, the runoff overturns the star leader in **165 of 947** eligible elections (17.4%). Now change **Candidates** to 6. The rate rises to about 25%. Open an example and check the runoff in the table.

### 2. Small samples are noisy

[Set up experiment 2](SIMULATE.md?event=reversal&model=strict-stars&trials=100&seed=42#simulator). With 100 elections the 95% interval runs from about 10% to 25%. Change **Elections** to 10,000. The interval shrinks to about 16.5% to 18%. Here a hundred times as many elections makes the interval about ten times narrower.

### 3. New voters, new answer

[Set up experiment 3](SIMULATE.md?event=reversal&model=strict-stars&trials=1000&seed=42#simulator). Press **Run again with a new seed** five times. Watch the intervals in **Your runs of this question**. The estimates vary. If you type seeds yourself, [space them at least one run length apart](LEARN.md#a-seed-makes-a-run-repeatable) to avoid repeating voters.

### 4. Check the simulator against exact mathematics

[Set up experiment 4](SIMULATE.md?event=different&a=1&b=2&model=rankings&candidates=3&voters=17&trials=10000&seed=42#simulator). How often do RCV-IRV and Ranked Robin disagree? For this model the [exact disagreement rate](LEARN.md#check-the-simulator-against-known-answers) is **6.69%** among elections that both methods decide. The dashed line marks it. Seed 42 gives 6.84%, with an interval of 6.33% to 7.39% that contains the exact answer.

### 5. Who elects the Condorcet winner?

[Set up experiment 5](SIMULATE.md?event=condorcet-miss&a=0&model=strict-stars&candidates=3&voters=17&trials=1000&seed=42#simulator). A Condorcet winner beats every rival one-on-one. STAR misses one in **7 of 922** elections (0.76%). Switch **Method** to RCV-IRV (2.93%), Plurality and Ranked Robin. Ranked Robin never misses, because it is built to elect the Condorcet winner whenever there is one.

### 6. Spoilers and ties

[Set up experiment 6](SIMULATE.md?event=removal&a=0&model=strict-stars&candidates=4&voters=17&trials=1000&seed=42#simulator). Remove one losing candidate and recount. Does the STAR winner change? It does in 15.3% of eligible elections, against 18.6% for RCV-IRV and 21.9% for Plurality. Approval never changes, because removing a candidate leaves everyone else’s approvals as they were.

Then [try ties](SIMULATE.md?event=tie&a=0&model=stars&candidates=3&voters=17&trials=10000&seed=42#simulator) with **0–5 stars, ties allowed**. STAR needs a tiebreak in 18.5% of elections with 17 voters. Change **Voters** to 18. Is an even number worse? Here the estimate is 17.9%, and the intervals overlap. One reason is that a ballot with equal scores for both finalists gives no runoff preference, so even 17 voters can split evenly.

### 7. Voters on a line

[Set up experiment 7](SIMULATE.md?event=condorcet-miss&a=1&model=spatial&candidates=3&voters=101&trials=1000&seed=42#simulator). Now voters and candidates stand on a left–right line, and each voter prefers nearer candidates. With an odd number of voters a Condorcet winner always exists. RCV-IRV misses it in **371 of 989** elections (37.5%). Change **Candidates** to 10. The rate rises to 66.5% (113 of 170). A tie for last place stopped the other 830 counts. Switch **Method** to STAR (3.0% with three candidates, 31.1% with ten) and to Ranked Robin, which never misses. Open an example to see each voter’s stars beside their ranking. [Read the full study](SPATIAL.md).

Now switch **Ballots** to **Voters in groups on a map** and **Candidates** back to 3. [Set it up directly](SIMULATE.md?event=condorcet-miss&a=1&model=clustered&candidates=3&voters=101&trials=1000&seed=42#simulator). Voters now share positions on two issues, and center squeeze becomes much rarer: RCV-IRV misses the Condorcet winner in **75 of 988** elections (7.6%), and STAR in 29 of 998 (2.9%). One election in this run has no Condorcet winner at all. On the line that never happens. [Compare the voter models](MODELS.md).

## Scale it up in Rust

The browser supports 3 to 10 candidates, up to 1,001 voters and 10,000 elections. The command-line client accepts up to 26 candidates, 100,000 voters and 10,000,000 elections. Distinct scores allow six candidates at most. The two ranking-change tests use three candidates. The client can save a JSON report. Run `replay` to check the counts, exclusions and any examples.

Your browser also shares a run among up to eight background threads (Web Workers), one per processor core, and the page says how long the count took. If workers are unavailable or a worker fails, the browser repeats the count on one thread. In [one Chrome test](https://github.com/masiarek/election-search/pull/5), 10,000 removal trials with 10 candidates and 1,001 voters took about 8 seconds on six threads and 41 seconds on one. Times vary by device. The client shares the elections among all processor cores. On a six-core laptop the million elections below take about 3.5 seconds instead of 21.5. Each election still gets its own random stream, so the report is byte for byte the same on any number of cores. Add `--threads 1` to leave the other cores free.

```sh
git clone https://github.com/masiarek/election-search.git
cd election-search
cargo run --release -- simulate --event reversal --candidates 6 --trials 1000000 --examples 0
```

Copy the page address to share your settings and seed. The results recalculate when the link opens. Your run history stays in the current tab until you reload it or change the question.

[Read the science behind the numbers](LEARN.md#the-science-behind-the-numbers) · [Compare five methods on 30,000 elections](PILOT.md) · [Rebuild and verify](CONTRIBUTING.md)
