# Election Search

Describe STAR marks as stars or scores. Reserve ranks and rankings for positions in a preference order. Preserve the original wording of quoted engine output.

Follow the [election reporting convention](CONTRIBUTING.md#link-an-election) when linking an election. Use the preferred pair of adjacent links, **BetterVoting · BV number** followed by **Full tabulation**. The second opens one complete `_tabulated.txt` file on GitHub with the ballots, all races and every counting step. Include Larry Hastings’s report for each STAR race. Preserve recorded draws and explain any difference between the published winner and a recount.

For generated examples without a BetterVoting ID, link the exact trial and its full tabulation. Follow the [STAR reporting guide](REPORTING.md) for totals, both rounds, tie decisions, denominators and replayable inputs. Identify the engine for each count. Only label the actual Larry Hastings engine output as his report. Include the pairwise matrix for Ranked Robin and round totals, eliminations and transfers for RCV-IRV.

Use synthetic examples only. Edit the Markdown, templates and report inputs, rebuild with `python3 -B tools/build.py` and run `python3 -B tools/check_docs.py`. Commit the regenerated pages and reports with the source changes.
