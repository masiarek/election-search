# Election Search

Describe STAR marks as stars or scores. Reserve ranks and rankings for positions in a preference order. Preserve the original wording of quoted engine output.

Follow the [election reporting convention](CONTRIBUTING.md#link-an-election) when linking an election. Use the preferred pair of adjacent links, **BetterVoting · BV number** followed by **Full tabulation**. The second opens one complete `_tabulated.txt` file on GitHub with the ballots, all races and every counting step. Include Larry Hastings’s report for each STAR race. Preserve recorded draws and explain any difference between the published winner and a recount.

For a transient simulation, link the exact trial and its full tabulation. For a curated reference example, check the Library and [BetterVoting sheet](https://docs.google.com/spreadsheets/d/1EXQsABY2qEu8kKQJGQdyQHn-C89hbCnNqZoGxKXZJNE/edit?gid=0#gid=0) for a match. Reuse the BV number or follow the Library’s BetterVoting workflow to publish the missing synthetic election. Include an illustration, verify the races, archive the inputs and full report, and update and read back the sheet row. Keep the trial link for replay.

Follow the [STAR reporting guide](REPORTING.md) for totals, both rounds, tie decisions, denominators and replayable inputs. Identify the engine for each count. Only label the actual Larry Hastings engine output as his report. Include the pairwise matrix for Ranked Robin and round totals, eliminations and transfers for RCV-IRV.

Use synthetic examples only. Edit the Markdown, templates and report inputs, rebuild with `python3 -B tools/build.py` and run `python3 -B tools/check_docs.py`. Commit the regenerated pages and reports with the source changes.
