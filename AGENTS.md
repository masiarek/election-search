# Election Search

Follow the [election reporting convention](CONTRIBUTING.md#link-an-election) when linking an election. Use the preferred pair of adjacent links, **BetterVoting · BV number** followed by **Full tabulation**. The second opens one complete `_tabulated.txt` file on GitHub with the ballots, all races and every counting step. Include Larry Hastings’s report for each STAR race. Preserve recorded draws and explain any difference between the published winner and a recount.

Use synthetic examples only. Edit the Markdown, templates and report inputs, rebuild with `python3 -B tools/build.py` and run `python3 -B tools/check_docs.py`. Commit the regenerated pages and reports with the source changes.
