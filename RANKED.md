# How often do the ranked methods disagree?

**Exact Rust benchmark · Three candidates · Nine voters**

[Find the next disagreement between the two ranked methods](FIND.md?mode=rr-irv#finder) · [Compare three winners](FIND.md)

In this model, [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), or instant runoff, and [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html) (RR) elect different candidates in **446,040 of 9,013,416 decided elections (4.95%)**. With all decision tiebreaks excluded, the result is **154,980 of 8,646,756 (1.79%)**. The difference shows why the report must identify its tie policy.

Every voter independently picks one of the six strict rankings with equal probability. Every voter ranks all three names. These are exact counts for that invented model. The rate depends on the assumptions above. The Rust report reproduces this fixed example. Run `cargo run --release -- exact --voters 9`.

## What went into the denominator?

There are 6⁹ = **10,077,696** equally likely ordered elections. RCV-IRV eliminates one last-place candidate at a time. A three-way first-round tie stops this count. RR compares each pair. If the win count ties, compare the sum of each leader’s head-to-head margins. With three candidates and an odd voter count, a tie for most wins requires a three-way cycle, so comparing the entire field again cannot separate a remaining tie. No lot order is supplied.

| Result | Allow numerical tiebreaks | Exclude decision tiebreaks |
| --- | ---: | ---: |
| Same winner | 8,567,376 | 8,491,776 |
| Different winners | 446,040 | 154,980 |
| Eligible elections | 9,013,416 | 8,646,756 |
| Excluded at the RCV-IRV step | 860,160 | 860,160 |
| Further exclusions at the RR step | 204,120 | 570,780 |
| Disagreement among eligible elections | 4.95% | 1.79% |

Exclusions are assigned once, checking RCV-IRV first. Of the **366,660** elections added by allowing the RR margin comparison, the methods disagree in **291,060**. No voter changed a ranking. The inclusion rule changes which elections enter the fraction. A tie for first when another candidate is uniquely last requires no elimination tiebreak.

## Three examples to print

These examples were selected for different patterns. A, B and C stand for Avi, Brook and Cole. Read A > B > C as “Avi first, Brook second, Cole third.” In all three examples RCV-IRV elects Avi, while Ranked Robin elects Brook without using a tiebreak.

| Example | Ballots grouped by ranking | RCV-IRV | Ranked Robin |
| --- | --- | --- | --- |
| 1 · Split transfers | 4 A>B>C, 3 C>B>A, 1 B>A>C, 1 B>C>A | First choices 4, 2, 3. Each survivor gains one vote. Avi beats Cole 5–4. | Brook beats Avi 5–4 and Cole 6–3. |
| 2 · One first choice | 4 A>B>C, 4 C>B>A, 1 B>A>C | First choices 4, 1, 4. Brook’s sole ballot moves to Avi. Avi beats Cole 5–4. | Brook beats both rivals 5–4. |
| 3 · The leader loses | 3 A>B>C, 2 B>A>C, 4 C>B>A | First choices 3, 2, 4. Both Brook ballots move to Avi. Avi beats Cole 5–4. | Brook beats Avi 6–3 and Cole 5–4. |

Example 1 is [the Library’s nine-voter exercise](CASES.md#c01). Examples 2 and 3 are additional constructed profiles. In each, Brook has the fewest first choices and beats both opponents directly.

## What changes when a tiebreak is allowed?

With **4 A>B>C, 4 B>C>A and 1 C>A>B**, RCV-IRV eliminates Cole and Avi wins 5–4. Avi beats Brook 5–4, Brook beats Cole 8–1 and Cole beats Avi 5–4. Everyone has one win. Brook’s margins add to +6, ahead of Avi at 0 and Cole at −6. RR elects Brook. Only the first report includes this example.

## How to check the calculation

There are **2,002** ways to group nine voters by the six possible rankings. For each group pattern, count both methods and weight the result by the number of ordered lists that have those counts. [The fixed arithmetic check](tools/check_nine.py) reproduces both columns. A separate enumeration of all 10,077,696 ordered elections gave the same totals. These checks concern this example only.

Giving every grouped pattern the same weight answers another question. The methods differ in **102 of 1,914** eligible patterns with numerical tiebreaks, or **42 of 1,842** without them. Never mix those numerators with the ordered-election denominators.

The simulation report accepts a requested number of examples, defaults to three, and prints the chosen ballots, counts and replay IDs after the totals. A full frequency run continues after it has enough examples. [See the requirements](FSD.md#fr-16) and [study design](STUDIES.md).
