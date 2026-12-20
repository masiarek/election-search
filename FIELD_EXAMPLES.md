# Three to five candidates

**Follow the voters.** [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) compares the two highest scorers in a runoff. [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) starts with first choices and transfers ballots as candidates leave. Click any picture to replay both counts.

Choose a field size · [3](FIELD_EXAMPLES.md#3-candidates) · [4](FIELD_EXAMPLES.md#4-candidates) · [5](FIELD_EXAMPLES.md#5-candidates) · [6](SIX_CANDIDATES.md#6-candidates) · [7](ABOVE_SIX.md#7-candidates) · [8](ABOVE_SIX.md#8-candidates) · [9](ABOVE_SIX.md#9-candidates) · [10](ABOVE_SIX.md#10-candidates)

The small examples use distinct scores. Below each example you can switch to 101 voters on a line, the model used in [the study of missed head-to-head winners](SPATIAL.md#full-counts). A disagreement counts different winners. A miss counts a method passing over a candidate who beats every rival. The two statistics answer different questions.

## 3 candidates

**A compromise can win with one first choice.** C beats A and B separately, 3–2 each time. C also has the most stars. STAR elects C, but only one voter puts C first. When RCV-IRV eliminates C, that voter puts A ahead of B. A wins the last round.

[![Five voters give C one first choice but 15 stars. STAR elects C and RCV-IRV elects A.](docs/comparisons/strict-stars-3-5-8.svg)](STAR_IRV.md?candidates=3&voters=5&trial=8#replay)

[Play the count](STAR_IRV.md?candidates=3&voters=5&trial=8#replay) · [BetterVoting · BV2319](https://bettervoting.com/hmb9bj/results) · [Full tabulation](docs/cases_tabulated/bv2319_hmb9bj_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-3-5-8_tabulated.txt)

Trial 8 · 5 voters · distinct scores · seed 42

**Compare at the same field size.** [Find a 101-voter example on a line](STAR_IRV.md?candidates=3&voters=101&model=spatial#replay) · [See disagreement rates](CANDIDATE_COUNT.md?candidates=3&voters=101&model=spatial#chart) · [Check the winner tests](BEST.md?candidates=3&voters=101&model=spatial#benchmark)

[Reverse the head-to-head result](STAR_IRV.md?candidates=3&voters=5&trial=3#replay) to see RCV-IRV keep the candidate who beats every rival.

## 4 candidates

**Different finalists change the question.** D and B lead with 23 stars each. D beats B 5–4 in the STAR runoff. RCV-IRV elects A in round three. Compare A with D directly and A wins 5–4. No candidate beats everyone. Choosing the score leader alone would still leave a tie.

[![Nine voters. D beats B in the STAR runoff. A wins the third RCV-IRV round.](docs/comparisons/strict-stars-4-9-8.svg)](STAR_IRV.md?candidates=4&voters=9&trial=8#replay)

[Play the count](STAR_IRV.md?candidates=4&voters=9&trial=8#replay) · [BetterVoting · BV2329](https://bettervoting.com/mfrmc9/results) · [Full tabulation](docs/cases_tabulated/bv2329_mfrmc9_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-4-9-8_tabulated.txt)

Trial 8 · 9 voters · distinct scores · seed 42

**Compare at the same field size.** [Find a 101-voter example on a line](STAR_IRV.md?candidates=4&voters=101&model=spatial#replay) · [See disagreement rates](CANDIDATE_COUNT.md?candidates=4&voters=101&model=spatial#chart) · [Check the winner tests](BEST.md?candidates=4&voters=101&model=spatial#benchmark)

## 5 candidates

**The runoff reverses a three-star lead.** C leads D by 37 stars to 34. Six of eleven voters prefer D to C. STAR elects D, who also beats every other rival. In RCV-IRV, A has no first choices. B’s only vote goes to E. With C and E on four votes apiece, D leaves on three. Two of D’s voters move to C, who wins 6–5.

[![D wins the STAR runoff 6–5. C beats E 6–5 in the fourth RCV-IRV round.](docs/comparisons/strict-stars-5-11-11.svg)](STAR_IRV.md?candidates=5&voters=11&trial=11#replay)

[Play the count](STAR_IRV.md?candidates=5&voters=11&trial=11#replay) · [BetterVoting · BV2334](https://bettervoting.com/jrxdwf/results) · [Full tabulation](docs/cases_tabulated/bv2334_jrxdwf_tabulated.txt) · [Simulation report](docs/comparisons/strict-stars-5-11-11_tabulated.txt)

Trial 11 · 11 voters · distinct scores · seed 42

**Compare at the same field size.** [Find a 101-voter example on a line](STAR_IRV.md?candidates=5&voters=101&model=spatial#replay) · [See disagreement rates](CANDIDATE_COUNT.md?candidates=5&voters=101&model=spatial#chart) · [Check the winner tests](BEST.md?candidates=5&voters=101&model=spatial#benchmark)

[Continue to six candidates](SIX_CANDIDATES.md) · [Explore seven to ten](ABOVE_SIX.md) · [Compare election sizes](CANDIDATE_COUNT.md#chart)
