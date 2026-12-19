# Run a simulation in your browser

Pick a question, press **Run** and watch the estimate settle. Each election gets new invented voters, who are counted under five methods. Nothing is installed and nothing leaves your computer. New to this? [Start with the basics](LEARN.md).

The simulator runs on the [project website](https://masiarek.github.io/election-search/simulate.html). It uses the same Rust counting code as the [command-line client](README.md), compiled to WebAssembly. Every run shows the `cargo run` command that reproduces it.

<!-- simulator -->

## Seven experiments to try

Each link sets up the simulator and runs it. Predict the answer before you look.

### 1. Does STAR’s runoff matter?

[Set up experiment 1](SIMULATE.md?event=reversal&model=strict-stars&candidates=3&voters=17&trials=1000&seed=42#simulator). With 17 voters and three candidates, the runoff overturns the star leader in **165 of 947** eligible elections (17.4%). Now change **Candidates** to 6. The rate rises to about 25%. Open an example and check the runoff in the table.

### 2. Small samples are noisy

[Set up experiment 2](SIMULATE.md?event=reversal&trials=100&seed=42#simulator). With 100 elections the 95% interval runs from about 10% to 25%. Change **Elections** to 10,000. The interval shrinks to about 16.5% to 18%. Ten times more elections make the interval about three times narrower.

### 3. New voters, new answer

[Set up experiment 3](SIMULATE.md?event=reversal&trials=1000&seed=42#simulator). Press **Run again with a new seed** five times. Each run draws fresh voters. Watch the bars in **Your runs of this question**: the results scatter, but most intervals overlap the same central value. About one in 20 will miss it.

### 4. Check the simulator against exact mathematics

[Set up experiment 4](SIMULATE.md?event=different&a=1&b=2&model=rankings&candidates=3&voters=17&trials=10000&seed=42#simulator). How often do RCV-IRV and Ranked Robin disagree? For this model the [exact answer](RANKED.md) is known: **6.69%**. The dashed line marks it. Seed 42 gives 6.84%, with an interval of 6.33% to 7.39% that contains the exact answer.

### 5. Who elects the Condorcet winner?

[Set up experiment 5](SIMULATE.md?event=condorcet-miss&a=0&model=strict-stars&candidates=3&voters=17&trials=1000&seed=42#simulator). A Condorcet winner beats every rival one-on-one. STAR misses one in **7 of 922** elections (0.76%). Switch **Method** to RCV-IRV (2.93%), Plurality and Ranked Robin. Ranked Robin never misses, because it is built to elect the Condorcet winner whenever there is one.

### 6. Spoilers and ties

[Set up experiment 6](SIMULATE.md?event=removal&a=0&model=strict-stars&candidates=4&voters=17&trials=1000&seed=42#simulator). Remove one losing candidate and recount. Does the STAR winner change? It does in 15.3% of eligible elections, against 18.6% for RCV-IRV and 21.9% for Plurality. Approval never changes, because removing a candidate leaves everyone else’s approvals as they were.

Then [try ties](SIMULATE.md?event=tie&a=0&model=stars&candidates=3&voters=17&trials=10000&seed=42#simulator) with **0–5 stars, equal scores allowed**. STAR needs a tiebreak in 18.5% of elections with 17 voters. Change **Voters** to 18. Is an even number worse? Here it barely matters: 17.9%, with overlapping intervals. One reason is that a ballot with equal scores for both finalists gives no runoff preference, so even 17 voters can split evenly.

### 7. Voters on a line

[Set up experiment 7](SIMULATE.md?event=condorcet-miss&a=1&model=spatial&candidates=3&voters=101&trials=1000&seed=42#simulator). Now voters and candidates stand on a left–right line, and each voter prefers nearer candidates. With an odd number of voters a Condorcet winner always exists. RCV-IRV misses it in **371 of 989** elections (37.5%). Change **Candidates** to 10. The rate rises to 66.5%, but only 170 elections are eligible: in 830 a tie for last place stopped the count. Switch **Method** to STAR (3.0% with three candidates, 31.1% with ten) and to Ranked Robin, which never misses. Open an example to see each voter’s stars beside their ranking. [Read the full study](SPATIAL.md).

## Scale it up in Rust

The browser keeps runs small so the page answers within a second or two. The command-line client counts the same way with no size limits beyond the library’s: up to 26 candidates, 100,000 voters and 10,000,000 elections. It also saves a JSON report that `replay` can check later.

```sh
git clone https://github.com/masiarek/election-search.git
cd election-search
cargo run --release -- simulate --event reversal --candidates 6 --trials 1000000 --examples 0
```

Your browser results are not saved. Copy the page address to share a setup: it records every setting and the seed.

[Read the science behind the numbers](LEARN.md#the-science-behind-the-numbers) · [Compare five methods on 30,000 elections](PILOT.md) · [Rebuild and verify](CONTRIBUTING.md)
