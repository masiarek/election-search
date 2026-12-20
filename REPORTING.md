# How should we report a STAR election?

**“A won 3–2” leaves a question. Why did A face C when B had just as many stars as C?** A useful [STAR Voting](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) report lets you check both decisions. Add the stars to pick two finalists. Then count which finalist each voter scored higher.

[Compare three formats](#finder) · [Read a count by hand](#why-did-c-advance) · [26 candidates](#large-fields) · [Review the proposals](#which-report-would-you-publish) · [Copy a reporting request](#a-reusable-request-for-a-person-or-an-ai)

## One election, three reports

Try **Brief result**, **Both rounds** and **Full tabulation** without changing the election. The full version also shows how [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) compares every pair and how [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) transfers votes in instant runoff. Choose **Include Larry Hastings’s STAR report** to check the count with a second engine.

Open **Watch STAR and RCV-IRV** to play the same election step by step. Each STAR bar measures stars. The runoff counts voters. The bands in the RCV-IRV diagram follow ballots between rounds. **Save diagram** downloads both counts as a printable image. **Next example** updates the picture and the report together.

<!-- finder -->

## Why did C advance?

Go back to [trial 73](REPORTING.md?mode=three&size=3-5&trial=73#finder) for this walkthrough. A [score](SCORES.md) tells you how many stars a voter gave a candidate. A **rank** tells you where that candidate falls in the voter’s order. Voter 1 gives A **four stars** and puts A **second** because B gets five.

Read down each candidate’s column to add the stars. Read across each voter’s row to compare two candidates.

| Voter | A | B | C | Which of B and C advances? | Which of A and C wins? |
| --- | ---: | ---: | ---: | --- | --- |
| 1 | 4 | 5 | 1 | B | A |
| 2 | 4 | 5 | 0 | B | A |
| 3 | 5 | 0 | 4 | C | A |
| 4 | 0 | 1 | 5 | C | C |
| 5 | 3 | 4 | 5 | C | C |
| **Total** | **16** | **15** | **15** | **C wins 3–2** | **A wins 3–2** |

**Scoring round.** A qualifies with 16 stars. B and C both have 15. The first tiebreak compares just those two candidates. Voters 3, 4 and 5 prefer C, so C takes the second spot. The first two voters prefer B to **both** finalists. Their ballots still express a preference between A and C.

**Automatic runoff.** Voter 3 gives A one more star than C. Voter 2 gives A four more stars than C. Each contributes **one** preference for A. A gets three preferences and C gets two. Equal Support is zero.

**Why the tiebreak belongs in the report.** B would beat A 4–1. That matchup never decided this election. A reader who sees only the star totals could easily pick the wrong opponent for A. A report that identifies the tie, shows B’s two and C’s three votes, and names the rule makes the result reproducible.

## Which report would you publish?

These are proposals for presentation. Switching the format leaves the counting rules and marks fixed.

| Option | What the reader sees | What the reader still needs |
| --- | --- | --- |
| **1 · Brief result** | A wins. Stars A 16, B 15, C 15. C wins the cutoff tie against B 3–2. A beats C 3–2 with zero Equal Support. | The individual marks and supporting arithmetic. Useful for a short message with a link. |
| **2 · Both rounds** | Distributions, totals and averages for everyone, the advancement rule and both runoff shares. | Ballots to verify the comparisons. A good first view for general readers. |
| **3 · Full tabulation** | Both rounds, grouped ballots, pairwise matrix, every tie decision, other methods and a replayable input. | The exact engine version and source data for an independent recount. Include both when publishing. |
| **4 · Public results plus full record** | The published election next to a downloadable count of the same races. | A note explaining any change in inputs, tie rules or recorded draw. The preferred pairing for library examples. |

**My recommendation for review** is to lead with the result, give both rounds on the page, and keep one complete text file within a click. The generator opens on the full report for readers checking the calculations. A quick answer can still link to the full count.

**Try the paired links.** In this synthetic election A leads 45 stars to B’s 33, while C misses the runoff by one star. B wins the runoff 9–8. Compare the results screen with the detailed record. [BetterVoting · BV2309](https://bettervoting.com/wbg9jm/results) · [Full tabulation](docs/cases_tabulated/bv2309_wbg9jm_tabulated.txt)

## What can each table prove?

**Ballot table.** State the candidate order once. A row marked “3 × 5, 1, 4” means three ballots, each giving A five stars, B one and C four. Multiply by three in every total and comparison. Keep the original marks, including zeroes. Explain how the counter treats blanks before grouping rows.

**Score distribution.** Use one row per candidate and columns from five stars down to zero. For A in trial 73 the six counts are **1, 2, 1, 0, 0, 1**. They add to five voters. The weighted sum is **5 × 1 + 4 × 2 + 3 × 1 = 16** and the mean is **16 ÷ 5 = 3.20 stars**. Sort by unrounded totals. B and C have identical distributions, yet C beats B. The distribution loses the information about which marks appeared together on each ballot.

**Pairwise matrix.** Each cell compares the candidate on the left with the one above it. Read the three numbers as votes for the row candidate, Equal Support and votes against. Here is trial 73.

| Row vs column | A | B | C |
| --- | --- | --- | --- |
| A | — | 1 / 0 / 4 | **3 / 0 / 2** |
| B | 4 / 0 / 1 | — | 2 / 0 / 3 |
| C | 2 / 0 / 3 | **3 / 0 / 2** | — |

Read **C against B** for the finalist tiebreak and **A against C** for the runoff. Each cell sums to five. Reversing a comparison swaps the outer numbers and preserves the middle one. The matrix by itself cannot tell you the score totals. [Compare the two ways of reading scores](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reporting/score_matrix_two_views.html)

## Which voters count in a percentage?

Suppose 100 valid ballots reach the runoff. On 46 of them A scores higher, on 34 B scores higher and on 20 the two finalists score equally. Those 20 ballots helped determine the finalists. In the runoff they express **Equal Support**.

| Question | Calculation | Answer |
| --- | --- | ---: |
| How many voters expressed a preference between the finalists? | 100 − 20 | 80 |
| What share of expressed preferences went to A? | 46 ÷ 80 | 57.5% |
| What share of all 100 ballots preferred A? | 46 ÷ 100 | 46% |
| How many preferred A over B beyond the number preferring B over A? | 46 − 34 | 12 |

A wins. Write **“46 preferred A, 34 preferred B and 20 scored them equally.”** The statement “57.5% of voters preferred A” needs the denominator. If nobody expresses a preference, show the tied count and applicable tiebreak. Leave the share of expressed preferences undefined.

Equal scores for just the finalists can appear on a ballot that strongly favors a third candidate. A flat ballot gives every candidate the same score. A blank contest contains no marks. When comparing software, check which of these the report includes in its ballot total. The [Library’s BetterVoting comparison](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reporting/reporting_diff_BV_LH.html) shows why totals can differ even when the runoff margin agrees.

## Large fields

**With 26 candidates, start with the two finalists.** There are 26 × 25 ÷ 2 = 325 distinct head-to-head comparisons. STAR uses the runoff between the two finalists to decide the winner once they qualify. A reader can check that decision without scanning all 325 pairs.

In this five-voter example T earns 21 stars and A earns 20. **T wins the runoff 2–1 with two equal-support ballots.** Switch from **Original stars** to **RCV-IRV rankings** below. The [left-to-right rule](TIED_SCORES.md) puts A ahead of T on both tied ballots. Now the comparison reads T 2, A 3. A also has three first choices and wins RCV-IRV immediately. The extra two preferences come from the rule that filled in the rankings.

<details><summary>See the 26-candidate diagram</summary>
<img src="docs/comparisons/left-to-right-26-5-127.svg" alt="T beats A by 2–1 with two equal. A wins three first choices in RCV-IRV.">
</details>

[26-candidate trial 127](#large-fields) · [BetterVoting · BV2331](https://bettervoting.com/qb6m82/results) · [Full tabulation](docs/cases_tabulated/bv2331_qb6m82_tabulated.txt) · [Simulation report](docs/comparisons/left-to-right-26-5-127_tabulated.txt)

<div class="pairwise" id="large-pairs"></div>

Choose a name to see its record against 25 rivals. Expand the table for individual margins. The CSV contains each pair once with counts from both sources. The full text report groups the score matrix into blocks of four columns. This worked example uses the command-line field size. The [interactive finder](STAR_IRV.md) keeps its ten-candidate limit.

## RCV-IRV rounds and transfers

Open **RCV-IRV rounds** in the [generator](#finder) to see the active count, each candidate’s share, eliminations and where the votes went. The **Download RCVis JSON** button saves these results for [RCVis](https://rcvis.com/), the independent chart tool used in [FairVote’s examples](https://fairvote.org/how-to-display-rcv-election-results/). The export contains the Rust round totals and transfers. A chart displays that count. To check the count independently, start with the rankings in the full report.

**Follow ballot 7.** It ranks C > B > A > D. In the nine-voter example B goes out first. The ballot stays with C. When C goes out, the count skips B and reaches A. The other C ballot also transfers to A. The final is **A 5, D 4**, with all nine ballots still active. Exhausting ballot 7 just because B was out would incorrectly turn the result into a 4–4 tie.

[![Play both counts. D wins the STAR runoff. B’s one vote and C’s two transfer to A in RCV-IRV.](docs/comparisons/strict-stars-4-9-8.svg)](STAR_IRV.md?candidates=4&voters=9&trial=8#replay)

[Nine-voter trial 8](STAR_IRV.md?candidates=4&voters=9&trial=8#irv-rounds) · [BetterVoting · BV2329](https://bettervoting.com/mfrmc9/results) · [Full tabulation](docs/cases_tabulated/bv2329_mfrmc9_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-4-9-8_tabulated.txt)

**Which winner has the stronger case?** A beats D head-to-head. D has more first choices and more stars. D and B lead the score round with 23 stars each and D wins their runoff 5–4. The two methods compare different finalists.

### Why does the finder show zero exhausted ballots?

This generator supplies a complete ranking for each voter. Even a ballot with equal stars receives an order covering every candidate. Whenever someone is still running, every ballot has a highest remaining choice. A tied elimination can stop the simulation with the election unresolved. All the ballots can still be active.

In an actual report, first check whether the ballot had a vote in the deciding round. A vote for the losing finalist counts in that round. A ballot with no usable candidate left contributes to neither finalist. The number of lower rankings that never became votes answers a separate question.

[Change one ballot and watch the final tally move from 9–8 to 10–8](https://masiarek.github.io/rcv-irv-library/exhaustion.html#change-one-ballot) · [Compare active ballots, exhausted ballots and equal scores](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/exhausted_ballots_301.html) · [See how 47 votes out of 100 become 61% of the final vote](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV_IRV_reporting.html)

### Did the voter have room for another choice?

In the [original Post-it video](https://www.youtube.com/watch?v=Vte4nly_Neg), three ballots have space left. In the [five-color follow-up](https://masiarek.github.io/rcv-irv-library/post-it-follow-up.html#watch), the voter fills all three spaces and wants a fourth. Report the same final status in both cases. Explain what the marks can establish about the cause.

- [Keep Blue, Pink and Gold, then add Purple fourth](https://masiarek.github.io/rcv-irv-library/post-it-follow-up.html#change-one-ballot) · [BetterVoting · BV2340](https://bettervoting.com/373gyv/results) · [Full tabulation](docs/cases_tabulated/bv2340_373gyv_tabulated.txt)
- [Fill all three spaces for all 20 voters in two hypothetical replays](https://masiarek.github.io/rcv-irv-library/post-its.html#fill-every-space) · [BetterVoting · BV2341](https://bettervoting.com/vbqj9g/results) · [Full tabulation](docs/cases_tabulated/bv2341_vbqj9g_tabulated.txt)

### How can three voters make six marks?

Three friends each approve of two ice cream flavors. Two choose Chocolate and Vanilla. One chooses Vanilla and Strawberry. **Vanilla gets three approvals out of three voters**. Dividing by six marks would make unanimous approval look like 50%. In a separate Choose-One race, two friends pick Chocolate and one picks Vanilla.

[Compare the marks on the two ballots](https://masiarek.github.io/star-voting-library/04_Approval/02_Examples/index.html#one-flavor-or-several) · [BetterVoting · BV2342](https://bettervoting.com/h78yqh/results) · [Full tabulation](docs/cases_tabulated/bv2342_h78yqh_tabulated.txt)

The report preserves the three starting ballots. The live practice election accepts further submissions.

## Stress tests for a reporting proposal

| Try this example | What a reader should be able to explain |
| --- | --- |
| [Shared score lead](FIND.md?mode=three&size=3-5&trial=4439#finder) | A and B each have 14 stars. There are two places, so no tiebreak is needed. B wins 3–2. |
| [Finalist tie](FIND.md?mode=three&size=3-5&trial=73#finder) | One remaining place and two tied candidates require an actual decision. |
| [Runoff reversal](FIND.md?mode=three&size=3-9&trial=1420#finder) | C leads A 30 stars to 29. A wins the runoff 5–4. State both results. |
| [Equal Support and a tied runoff](docs/counts/strategy-159-after.txt) | Eight prefer A, eight prefer B and one scores both equally. A’s 47 stars beat B’s 43 under the score tiebreak. |
| [The next tiebreak](docs/counts/balance.txt) | A and B tie 2–2 in the runoff and 9–9 on stars. A wins the five-star count 1–0. |
| [A draw is required](CASES.md#c12) | Distinguish a published draw from a counter that stops unresolved. Record the tied names, remaining places and supplied draw order. |
| [Four candidates and three winners](FIND.md?mode=three&size=4-11&trial=3844#finder) | Show every head-to-head result and the elimination order. The three rules use the same voters in different ways. |

## A reusable request for a person or an AI

Copy this with the synthetic ballots or a link to a saved trial. If the only input is a ranking, ask for scores or label any invented scores as a separate hypothetical election.

```text
Produce a single-winner STAR tabulation I can check by hand.
Start with the winner and the decisive comparison.
Name the source, method version, tie rules and candidate order.
Use stars or scores for the marks and ranks for places in an order.
Show the original score rows, multiplicities and ballot total.
Explain blanks, exclusions and how many ballots the counter used.
For each candidate show counts at 5, 4, 3, 2, 1 and 0 stars,
the weighted total and mean. Name both finalists and explain why.
Show every tiebreak in order, with the tied names and actual values.
Give the full For / Equal Support / Against matrix.
Report both runoff counts, Equal Support and the denominator
for each percentage. Check that the counts balance.
Include Larry Hastings’s STAR report when the engine can run.
Label any independent reconstruction and identify missing evidence.
Keep an unresolved draw open unless a recorded decision is supplied.
For comparisons, add Ranked Robin matchups and margin tiebreaks,
then each RCV-IRV round, elimination, transfer and exhaustion count.
Provide one full text report and replayable input. If there is a
BetterVoting election, pair its results link with the full report.
```

## What to check before publishing

1. **Can I recreate the input?** Match the candidate order, voter count and score scale. Compare grouped weights with the number of original ballots. Keep real voter information out of public examples.
2. **Can I recover both finalists?** Recalculate the score totals and each deciding comparison. Getting the winner right can mask a wrong second finalist.
3. **Does the runoff balance?** The two preference counts plus Equal Support must equal the ballots counted. Identify any excluded ballots separately.
4. **Can I repeat the calculation?** Keep the seed and trial for a simulation, or the source file and exact counter version for a saved example. Preserve any outside draw.
5. **Can I tell why two reports differ?** Compare inputs, treatment of blanks, tied scores and tie policy before comparing winners. Explain discrepancies beside the reports.

## Where the numbers come from

The generator runs the [Election Search counter](TESTS.md#what-is-the-pinned-star-crate) in your browser. The instant text is formatted from Rust results. The optional recount downloads Python, PyYAML and the [pinned Library version of Larry Hastings’s STAR engine](https://github.com/masiarek/star-voting-library/tree/f6e6993bc7d3c22493e06c96930e737b0253a97a/STARVote_LH_tabulation_engine). It feeds that engine the same ungrouped stars and inserts its STAR section. It checks totals, finalist identities, both runoff counts, Equal Support and the winner. The surrounding rankings, matrix and transfers come from Election Search. You can download the YAML input to run the count yourself.

The optional engine needs network access to jsDelivr and GitHub. The ballots stay in your browser. Choosing the recount keeps it on for the next example in this page. A saved trial reopens with the instant Rust report. These generated cases use distinct stars and odd voter counts, so the saved examples above cover other tie and Equal Support cases.

[STAR Reporting in the Library](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reporting/index.html) · [Larry Hastings’s format](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reporting/reporting_LH/index.html) · [BetterVoting’s format](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reporting/reporting_BV/index.html) · [Reporting true ties](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reporting/reporting_ties.html)
