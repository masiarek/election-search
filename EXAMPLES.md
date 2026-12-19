# Questions the library should answer

These worked examples describe what a useful result would look like. All use invented ballots. A good result includes enough information to reproduce the count, including ties and the rules applied.

[Read a STAR ballot](#four-ways-to-mark-a-star-ballot) · [See a runoff reversal](#runoff-reversal) · [Explore tiebreaks](#which-tiebreak-mattered)

## Same rankings

**Can the same rankings elect different winners?** Yes. The nine voters in [BV2192](https://bettervoting.com/6bry7c/results) score three candidates. Reading each row from highest to lowest gives a strict ranking with no tied or missing choices. Both ranked methods receive exactly those rankings.

| Voters | Ranking | Avi | Brook | Cole |
| ---: | --- | ---: | ---: | ---: |
| 4 | Avi > Brook > Cole | 5 | 3 | 0 |
| 3 | Cole > Brook > Avi | 0 | 3 | 5 |
| 1 | Brook > Avi > Cole | 3 | 5 | 0 |
| 1 | Brook > Cole > Avi | 0 | 5 | 3 |

**[RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html)** counts first choices. Avi starts with four, Cole three and Brook two. Brook drops out. One ballot moves to Avi and one to Cole. **Avi wins 5–4.**

**[Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html)** compares candidates two at a time. Brook beats Avi 5–4 and Cole 6–3. Avi beats Cole 5–4. **Brook wins both matchups** and is the Condorcet winner, the candidate who beats every opponent. Neither count needs a tiebreak.

[Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/05_Practice/cases/cases_tabulated/ex05_center_squeeze_tabulated.txt) · [Read the C01 case notes](CASES.md#c01) · [Compare the methods on simulated ballots](PILOT.md)

## How a ballot assumption changes the answer

Keep the same nine sets of scores. [STAR Voting](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) means **Score Then Automatic Runoff**. The two highest star totals advance, and a ballot backs whichever finalist it scored higher.

| Rule | Avi | Brook | Cole | Result |
| --- | ---: | ---: | ---: | --- |
| [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html) first choices | 4 | 2 | 3 | Avi wins |
| STAR total stars | 23 | 31 | 18 | Brook defeats Avi 5–4 |
| Approve at 3 stars or above | 5 | 9 | 4 | Brook wins |
| Approve at 4 stars or above | 4 | 2 | 3 | Avi wins |

Both [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) counts are hypothetical. Seven voters gave Brook three stars. Moving the cutoff changes all seven approvals. The project must show that assumption with the result. Direct Approval ballots contain independent yes or no marks.

Rankings alone leave the scores open. Compare [BV2225](https://bettervoting.com/ywx39y/results) with [BV2226](https://bettervoting.com/82gg36/results) on BetterVoting. Both use the same rankings. The voters who rank Blair second change their scores from one star to four. The STAR winner changes. See [Preference vs. Support](https://masiarek.github.io/star-voting-library/07_Concepts/scores_and_ranks/preference_vs_support.html).

## Four ways to mark a STAR ballot

What happens if we take one copy of **each of the four small ballots** on the right of this graphic? That gives us an invented four-voter election. The large ballot repeats the bottom-right example, so we count it only once.

<!-- star-ballot -->

A blank counts as zero. Each column below is one voter. The final column adds each candidate’s stars.

| Candidate | Traditional | Anyone but Carmen | Ranked | Nuance | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Andre | 0 | 5 | 5 | 5 | **15** |
| Blake | 0 | 5 | 4 | 0 | 9 |
| Carmen | 5 | 0 | 3 | 4 | **12** |
| David | 0 | 5 | 2 | 1 | 8 |
| Erin | 0 | 5 | 0 | 0 | 5 |

**Andre wins 3–1.** Andre and Carmen have the two highest totals. Only the first voter scores Carmen higher. The other three prefer Andre by five, two and one stars respectively. Each gives Andre one runoff vote. The second voter ties four favorites, so a strict ranking would require extra information.

[Larry Hastings’s STAR tabulation](docs/counts/star-ballot.txt) · [Four ballots on BetterVoting · BV2316](https://bettervoting.com/37t9y8/results) · [Download the four ballots](reference/star-ballot.json) · [What the scores tell us](SCORES.md#how-to-read-a-star-ballot)

## Runoff reversal

**Can the leader in stars lose the automatic runoff?** In [C02](CASES.md#c02), each voter gives each candidate 0 to 5 stars.

| Voter | Almond | Brownie | Cocoa | Prefers in runoff |
| --- | ---: | ---: | ---: | --- |
| 1 | 5 | 1 | 2 | Almond |
| 2 | 4 | 5 | 0 | Brownie |
| 3 | 4 | 5 | 0 | Brownie |
| **Total** | **13** | **11** | **2** | **Brownie 2–1** |

Almond’s four-star advantage on the first ballot outweighs the two single-star differences in the score totals. In the runoff, each of those two ballots backs Brownie. The event requires a **unique** score leader and a different winner in a decisive runoff. A tied score lead is a separate event.

[STAR count · C02](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/runoff_overturns_leader/cases/cases_tabulated/01a_c3_b3_more-stars-fewer-voters_tabulated.txt) · [BetterVoting · BV2312](https://bettervoting.com/wf9729/results)

## Which tiebreak mattered?

**Can the same candidate win through different steps?** Both [C07](CASES.md#c07) and [C08](CASES.md#c08) elect Alice. Both end in a 1–0 runoff with one voter scoring the finalists equally. The difference comes earlier.

| Step for the second finalist | C07 | C08 |
| --- | --- | --- |
| Ben and Cara tie in total stars | 6–6 | 4–4 |
| Voters preferring each | 1–1 | 1–1 |
| Ballots awarding five stars | Ben 1, Cara 0 | Ben 0, Cara 0 |
| What settles the slot? | Five-star count | Published lot order |

The five-star comparison was **reached twice** and **decisive once**. A lot order is a priority list used when the other checks cannot separate candidates. C08 uses a recorded order. The pair was chosen to teach a rule, so one out of two here cannot estimate how common lots are.

[See four counts on BetterVoting · BV2314](https://bettervoting.com/dvwbfd/results). Races 1 and 2 show the finalist ties above. Races 3 and 4 show a tied runoff. With no five-star scores, a draw selects Alice in C09. One five-star score settles C10 for Alice.

**Larry Hastings’s STAR tabulations** · [STAR count · C07](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_tabulated/tie_break_01_scoring_five_star_breaks_tabulated.txt) · [STAR count · C08](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_tabulated/tie_break_02_scoring_no_fives_to_lot_tabulated.txt) · [STAR count · C09](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_tabulated/tie_break_03_runoff_no_fives_to_lot_tabulated.txt) · [STAR count · C10](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_tabulated/tie_break_04_runoff_five_star_breaks_tabulated.txt)

## Four candidates on 11 stars

[Case C12](CASES.md#c12) shows why it helps to compare the finalists as well as the winner. The same five ballots give Ada, Ben, Cara and Doug 11 stars apiece.

| Step | [Library count](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_ladder/cases/cases_tabulated/tie_break_ladder_matchups_eliminate_loser_tabulated.txt) | [BetterVoting · BV2315](https://bettervoting.com/gggv29/results) |
| --- | --- | --- |
| Compare the tied candidates | Doug loses all three matchups and drops out. | The count skips the matchup step for this four-way tie. |
| Count five-star scores | Ada, Ben and Cara each have one. | Doug has two and advances. The other three have one each. |
| Select the remaining finalists | The recorded order selects Ada and Ben. | A draw selects Cara. |
| Runoff | Ada wins 2–1. Two voters scored both finalists equally. | Cara beats Doug 3–2. |

The counts diverge **before the draw**. The Election Search prototype stops when the remaining tie requires a draw. [How we test the count](TESTS.md#evidence)

## A STAR result worth investigating

[Five voters in C03](CASES.md#c03) produce three winners under three definitions.

| Voters | Ann | Bob | Carl |
| ---: | ---: | ---: | ---: |
| 3 | 5 | 4 | 3 |
| 2 | 0 | 3 | 5 |
| **Stars** | **15** | **18** | **19** |

Ann is the unique favorite of three voters and beats each rival 3–2. Carl leads in stars. STAR sends Carl and Bob to the runoff. The same three Ann supporters give Bob 4 and Carl 3, so **Bob wins 3–2**. This is a counterexample to always electing a strict first-choice majority winner and to always electing a Condorcet winner.

[STAR count · C03](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/cases/cases_tabulated/three_winners_cw_score_runoff_tabulated.txt) · [BetterVoting · BV2313](https://bettervoting.com/rvp9tj/results) · [Compare all five methods](CRITERIA.md#one-dataset-for-five-methods)

**Try removing a losing candidate.** [Remove Carl](docs/counts/c03-without-carl.txt) and keep every remaining score unchanged. Ann now beats Bob 3–2. [Remove Ann](docs/counts/c03-without-ann.txt) instead, starting again from the original, and Bob still beats Carl 3–2. This gives a positive and a negative test for the precise question “Can deleting one loser change the winner on fixed scores?” It makes no prediction about how people would rescore a changed field.

A single election can exhibit several properties. A report must retain all applicable labels while counting the election only once per statistic. A criterion failure can be a correct application of the rule. A wrong total is a software defect.

## More support, worse result

A change across two elections needs **two sets of ballots and the exact change**. [C14 and C15](CASES.md#c14) give an RCV-IRV example. Here the single omitted name on each source ranking is placed last to make the change explicit. No ballot needs that last choice in these counts.

| Voters | Original | After raising X |
| ---: | --- | --- |
| 12 | X > Y > Z | X > Y > Z |
| 8 | Y > Z > X | Y > Z > X |
| 4 | Y > Z > X | X > Y > Z |
| 10 | Z > X > Y | Z > X > Y |

Originally Z goes out with 10 and X beats Y 22–12. After four voters raise X, Y goes out with 8 and Z beats X 18–16. The order of Y and Z stays fixed on every ballot. This is a failure of **monotonicity**, the principle that raising a winner alone should preserve the win.

The score version of that test would allow only the winner’s score to increase. Reassigning stars to the entire ranking would change several candidates at once. A surprising STAR result needs a fresh count and a check of the allowed change before it can be called a counterexample.

[See the event definitions](FSD.md#events) · [Check a complete four-outcome study](STUDIES.md#four-outcomes)
