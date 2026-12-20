# Same ballots, three winners

Can [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) and [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) all disagree? **Yes, even with five voters.** Choose a comparison, then use **Next example** to find another election. Each row shows stars and the ranking those stars imply.

Open **Watch STAR and RCV-IRV** to play those two counts. Ranked Robin’s pairwise matrix is in the full tabulation. The [two-method finder](STAR_IRV.md#finder) also lets you look for a winner who [beats every rival or earns more stars](STAR_IRV.md#what-does-better-mean).

<!-- finder -->

## How can five voters elect three winners?

In [trial 73](FIND.md?mode=three&size=3-5&trial=73#finder), read each row in A, B, C order. The five voters give **4, 5, 1** · **4, 5, 0** · **5, 0, 4** · **0, 1, 5** · **3, 4, 5** stars. Every ballot ranks all three candidates.

- **STAR elects A.** Add the stars. A has 16. B and C tie at 15 for the other finalist spot. Three voters prefer C to B, so C advances. In the automatic runoff, three voters prefer A to C. A wins 3–2.
- **Ranked Robin elects B.** Compare every pair. B beats A 4–1, A beats C 3–2 and C beats B 3–2. Each candidate wins once. Add the signed margins among those tied. B’s win by three and loss by one give B **+2**. A has −2 and C has 0.
- **RCV-IRV elects C.** Instant runoff starts with A 1, B 2, C 2. Eliminate A. The only A voter prefers C over B, so C wins 3–2.

Try [another five-voter election](FIND.md?mode=three&size=3-5&trial=4439#finder) where both STAR finalists advance without a tiebreak. Or check [the same comparison with nine voters](FIND.md?mode=three&size=3-9&trial=24#finder).

## What changes with a fourth candidate?

With three candidates, a candidate who beats both rivals head-to-head is the [Condorcet winner](LEARN.md#words-used-on-this-site). Ranked Robin would elect them. For three different winners, STAR and RCV-IRV would both have to leave that candidate out of the final pair. That leaves the **same two rivals** in both runoffs, where the same voters pick the same winner. An outright first-choice majority would also win every matchup.

So with these complete rankings and an odd number of voters, three different winners require a cycle. Each candidate beats one rival. Ranked Robin needs its tiebreak.

**Four candidates allow different final pairs.** In [trial 3,844 with 11 voters](FIND.md?mode=three&size=4-11&trial=3844#finder), A and B each have 31 stars and both qualify. STAR elects A. D beats every rival head-to-head and wins Ranked Robin. RCV-IRV eliminates D first and ultimately elects B. None of the three rules needs a tiebreak to make a decision. Two candidates can have equal totals without a tie over who advances.

## Find a particular disagreement

[STAR vs Ranked Robin](FIND.md?mode=star-rr#finder) · [STAR vs RCV-IRV](FIND.md?mode=star-irv#finder) · [Ranked Robin vs RCV-IRV](FIND.md?mode=rr-irv#finder) · [All three differ](FIND.md?mode=three#finder)

A pair search requires that pair to disagree. The third method can agree with either or choose someone else. Every example here has three decided counts. For four-candidate searches with three distinct winners we also exclude decision tiebreaks.

## How the search works

The [Rust simulator](README.md) creates synthetic voters using seed 42. It draws each voter’s scores uniformly **without replacement** from 0 through 5, independently across voters. Sorting each row from high to low gives both ranked methods exactly the same order. Real STAR ballots can have equal scores. This experiment uses distinct scores so we never invent an order between tied candidates. [Why scores cannot be recovered from rankings](SCORES.md)

**Next example** checks successive numbered trials for the next match. **Copy link** saves that trial, and your browser’s Back button returns to the previous one. A search pauses after 100,000 trials without a match. You can continue through ten million trials. These are selected examples. Use **How often?** for a separate run of 10,000 trials with the same model, including the misses and an accounting of exclusions. For pair rates, the third method can be undecided.

[Measure three different winners](SIMULATE.md?event=three-winners&model=strict-stars&candidates=3&voters=5&trials=10000&seed=42#simulator) · [Review STAR reporting options](REPORTING.md) · [How to reproduce a run](SIMULATE.md#scale-it-up-in-rust)
