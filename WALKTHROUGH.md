# Can the candidate who beats everyone lose?

**A five-minute screen recording.** Start with the same rankings under [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) and [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html). Once viewers see why counting rules matter, bring in [STAR Voting](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) and reveal the scores behind the rankings.

## 0:00–1:10 · Keep the rankings fixed

Open [nine voters and three candidates](SPATIAL.md#a-small-example-of-center-squeeze). Show the first choices and pause before revealing the transfers.

> B has only two first choices. If we eliminate B, who wins? Now imagine two separate votes. Five voters prefer B to A. Six prefer B to C. Would you want B to stay in?

RCV-IRV drops B and elects A. Ranked Robin elects B. Both methods saw exactly the same rankings.

[BetterVoting · BV2317](https://bettervoting.com/322jt2/results) · [Full tabulation](docs/cases_tabulated/bv2317_322jt2_tabulated.txt)

## 1:10–2:10 · Show the case for STAR

[Play BV2319](STAR_IRV.md?candidates=3&voters=5&trial=8#replay). Pause when the finalists appear. Point first to total stars, then to people in the runoff.

> C has only one first choice, but enough support across the room to earn 15 stars. In the runoff, three people prefer C to A. C also beats B. Watch what happens when we count first choices instead.

[BetterVoting · BV2319](https://bettervoting.com/hmb9bj/results) · [Full tabulation](docs/cases_tabulated/bv2319_hmb9bj_tabulated.txt)

## 2:10–3:10 · Give the counterexample equal time

[Play BV2318](STAR_IRV.md?candidates=3&voters=5&trial=3#replay). Show the five ballots before starting the replay. Use the same colors and scale as before.

> This time B beats both rivals but finishes third in stars. Look at A against B. Two voters give A a three-star advantage each. Three voters give B a one-star advantage each. A has three more stars, yet B wins the head-to-head vote. Which result would you choose?

[BetterVoting · BV2318](https://bettervoting.com/jkq3r2/results) · [Full tabulation](docs/cases_tabulated/bv2318_jkq3r2_tabulated.txt)

## 3:10–4:20 · Zoom out

[Show the 17-voter chart](CANDIDATE_COUNT.md?candidates=3&voters=17&model=strict-stars#chart). Point at both bars. Then [compare the winners](BEST.md?candidates=3&voters=17&model=strict-stars#benchmark).

> We made up 10,000 elections with three candidates and distinct scores. Both rules picked a winner in 8,881. They disagreed in 593. When a candidate beat every rival, STAR found that person about 99% of the time and RCV-IRV about 97%. Those figures describe these simulated ballots. Let’s change the assumptions.

## 4:20–5:00 · Let the viewer try it

[Open the tied ballot example](STAR_IRV.md?candidates=3&voters=5&model=seeded-stars&trial=16#replay). Compare races 2 and 3. Finish on the **Next example** button.

> These two voters scored A and B equally. We supplied the extra order to make a ranking. Changing just that order changes who wins. Try the next example and decide which result you prefer.

[BetterVoting · BV2324](https://bettervoting.com/vbdjwp/results) · [Full tabulation](docs/cases_tabulated/bv2324_vbdjwp_tabulated.txt)

## Links for the description

[Replay the five ballots](STAR_IRV.md?candidates=3&voters=5&trial=8#replay) · [Find another example](STAR_IRV.md#finder) · [How often do they disagree?](CANDIDATE_COUNT.md#chart) · [What does better mean?](BEST.md#benchmark) · [Compare report styles](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reporting/report_styles.html)

Save [Schulze and the three-way cycle](BEST.md#when-no-one-beats-every-rival) for a follow-up. Keep the detailed reports in the description so viewers can check the counts at their own pace.
