# When do STAR and RCV-IRV disagree?

[**What’s the difference between ranks and scores?**](https://masiarek.github.io/star-voting-library/07_Concepts/scores_and_ranks/scores_vs_ranks.html) A ranking tells us who comes first, second and third. A score tells us how many stars each candidate gets. Giving Avi, Brook and Cole **5, 4, 0** or **5, 1, 0** produces the same ranking, Avi > Brook > Cole. Brook gets three fewer stars on the second ballot.

[STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html) uses stars to select two finalists and a head-to-head vote to choose the winner. [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), or instant runoff, needs rankings. Sorting distinct scores gives the preference order expressed on each ballot. [Many different sets of scores can fit the same ranking.](https://masiarek.github.io/star-voting-library/07_Concepts/scores_and_ranks/ranking_does_not_determine_scores.html)

[See four ways to fill out a STAR ballot](#how-to-read-a-star-ballot) · [Try changing Brook’s stars](#what-if-only-the-rankings-survived)

## One election with two winners

[BetterVoting · BV2192](https://bettervoting.com/6bry7c/results) has nine complete score ballots. [Case C01](CASES.md#c01) gives the source files.

[Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/05_Practice/cases/cases_tabulated/ex05_center_squeeze_tabulated.txt) · [Worked example](https://masiarek.github.io/star-voting-library/01_STAR/05_Practice/cases/cases_pages/ex05_center_squeeze.html#what-the-engine-says) · [Follow the RCV-IRV transfers](https://masiarek.github.io/star-voting-library/01_STAR/05_Practice/cases/cases_tabulated/ex05_center_squeeze_RCV-IRV_tabulated.txt)

The Library’s transfer report leaves zero scores unranked. Here they come last. The same two Brook ballots transfer in either count. Reading the scores from highest to lowest gives the ranking in the last column. The four rows cover all nine voters.

| Voters | Avi | Brook | Cole | Derived ranking |
| ---: | ---: | ---: | ---: | --- |
| 4 | 5 | 3 | 0 | Avi > Brook > Cole |
| 3 | 0 | 3 | 5 | Cole > Brook > Avi |
| 1 | 3 | 5 | 0 | Brook > Avi > Cole |
| 1 | 0 | 5 | 3 | Brook > Cole > Avi |

**STAR elects Brook.** Brook has 31 stars, Avi 23 and Cole 18. Five voters prefer Brook to Avi and four prefer Avi to Brook. Brook wins 5–4.

**RCV-IRV elects Avi.** Avi has four first choices, Cole three and Brook two. Brook goes out. The two transfers split, and Avi beats Cole 5–4.

Every comparison above follows directly from the scores. No one had to invent a ranking to break an equal score. This is a clean disagreement on the same expressed order. A second example is [C03](EXAMPLES.md#a-star-result-worth-investigating), where Ann wins the first-choice majority and Bob wins STAR.

## What if only the rankings survived?

Seven voters put Brook second. Keep every mark except the score for Brook on those seven ballots. If each gives Brook one star, Brook has 17 stars. With three stars each, Brook has 31. Both assignments preserve all nine orders.

<!-- score-guide -->

Open a row for Larry Hastings’s STAR tabulation. [BV2311](https://bettervoting.com/tmxyhh/results) shows the three hypothetical counts in order, with 1, 2 and 4 stars. [BV2192](https://bettervoting.com/6bry7c/results) has the original 3-star ballots.

| Stars for Brook when second | Avi | Brook | Cole | STAR | RCV-IRV |
| --- | ---: | ---: | ---: | --- | --- |
| [1 · hypothetical](docs/counts/brook-1.txt) | 23 | 17 | 18 | Avi 5–4 over Cole | Avi 5–4 |
| [2 · hypothetical](docs/counts/brook-2.txt) | 23 | 24 | 18 | Brook 5–4 over Avi | Avi 5–4 |
| [3 · original case](docs/counts/brook-3.txt) | 23 | 31 | 18 | Brook 5–4 over Avi | Avi 5–4 |
| [4 · hypothetical](docs/counts/brook-4.txt) | 23 | 38 | 18 | Brook 5–4 over Avi | Avi 5–4 |

The rankings alone are consistent with both agreement and disagreement. The four rows are selected scenarios. **Three rows out of four is not a probability.** The other marks were fixed for this illustration, and no distribution over scores has been supplied. See the same effect with Blair in [C04 and C05](CASES.md#c04). Compare the ballots on BetterVoting at [one star · BV2225](https://bettervoting.com/ywx39y/results) and [four stars · BV2226](https://bettervoting.com/82gg36/results). [STAR count · C04](https://masiarek.github.io/star-voting-library/method_comparisons/preference_vs_support/cases/cases_tabulated/bv2225_ywx39y_center_tolerated_tabulated.txt) · [STAR count · C05](https://masiarek.github.io/star-voting-library/method_comparisons/preference_vs_support/cases/cases_tabulated/bv2226_82gg36_center_supported_tabulated.txt)

## How to read a STAR ballot

Read across a candidate’s row to find their score. A blank earns zero stars. You can give several candidates the same score. If two finalists get the same score, the ballot gives neither a runoff vote.

<!-- star-ballot -->

Look at the bottom two small ballots. In “ranked,” Andre gets 5 stars and Blake gets 4. In “nuance,” Andre gets 5 and Blake gets 0. Either ballot gives Andre **one** runoff vote against Blake. The difference of four stars for Blake matters when selecting the finalists.

[Read all four ballots as a table and count the runoff](EXAMPLES.md#four-ways-to-mark-a-star-ballot).

## When sorting fails

**Equal scores.** If Avi and Brook both get 5 stars and Cole gets 1, the ballot says Avi = Brook > Cole. Both Avi > Brook > Cole and Brook > Avi > Cole respect the strict comparisons. Choosing the first name in a file would inject a preference. A strict comparison excludes this election and reports why. A future sensitivity study could examine both orders.

**More candidates than scores.** There are six whole-star levels from 0 through 5. With seven candidates every complete score row must have an equal pair. A strict projection of such a field is impossible without more information. Conversely, a strict three-candidate ranking fits **20** different score rows, one per choice of three distinct levels from six.

**Missing names.** If a voter stops after one name, the order of the others remains unknown. A blank counted as zero by a score rule does not supply the missing preference among zeroes.

## How the study should report this

| Starting information | Permitted claim |
| --- | --- |
| Complete scores, strict on every ballot | An exact comparison using the order implied by those scores. |
| Scores with ties | Show the weak order and the reason a strict count is unavailable. Report sensitivity results separately if a completion model is chosen. |
| Rankings alone | Report STAR outcomes conditional on stated scoring assumptions. If feasible, enumerate allowed assignments and give the possible winners with a supporting assignment for each. |
| A modeled electorate | Generate scores and rankings using a disclosed strategy for each method. Compare the same simulated voters and retain both ballot sets. |

A frequency report must show how many elections were lost to score ties. Even one ambiguous ballot can make the whole election ineligible for an exact comparison. Filtering out those elections can change the population drastically. An undefined rate is the correct result if none qualify.

[Preference vs. Support](https://masiarek.github.io/star-voting-library/07_Concepts/scores_and_ranks/preference_vs_support.html) · [Projection requirements](FSD.md#fr-15) · [Ranked comparison report](RANKED.md)
