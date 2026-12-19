# Can we reproduce VSE Sim’s chart?

**Yes, with the revision that produced the chart.** The current code we tested gives a different result. The biggest gap is the fully strategic scenario. Its published voter satisfaction efficiency is **60.50%**. The later code gives **77.28%**. The gap is 16.78 percentage points using the displayed values.

This checks one [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) study from [VSE Sim](https://github.com/electionscience/vse-sim), which models instant runoff voting under different strategies. It does not validate every chart or tell us how actual voters behave.

## Which results changed?

The [published configuration](https://github.com/electionscience/vse-sim/blob/558e6568f0aa2abe6d76234e4916b31d8abc9669/docs/irv-simulation.md) uses the KS voter model, 40 voters, six candidates, noisy polling information, seed `target15000` and ten seeded chunks of 1,500 elections. Each electorate is counted under five ballot strategies. A strategy percentage describes how ballots are generated. It is separate from the percentage of voters who benefit.

<!-- vse-chart -->

| Strategic share | Published | Chart code rerun | After polling fix | Later checkout | Later 95% interval |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0% | 86.58% | 86.58% | 86.81% | 86.81% | 86.33–87.30% |
| 25% | 82.15% | 82.15% | 86.29% | 86.29% | 85.80–86.78% |
| 50% | 72.97% | 72.97% | 82.34% | 82.34% | 81.78–82.91% |
| 75% | 65.43% | 65.43% | 78.87% | 78.87% | 78.21–79.52% |
| 100% | 60.50% | 60.50% | 77.28% | 77.28% | 76.58–77.97% |

The chart and later estimates each average 15,000 election-level values per scenario. The intervals use 1.96 standard errors as in the upstream script. They measure simulation noise within a particular model. They do not include model uncertainty. [Download the full-precision table](reference/vse.csv).

## Why the version matters

The [chart revision](https://github.com/electionscience/vse-sim/tree/38516893a05d566c1eb4a307c19fd993f9e5ff71) passed a list of candidates in finishing order into a polling step that expected one result per candidate. Imagine B wins, C is second and A is third. The finish list is B, C, A. A poll expecting a value for A, then B, then C needs 0, 2, 1. Reading one format as the other can change which candidates a strategy treats as front-runners.

The [polling fix](https://github.com/electionscience/vse-sim/commit/ac1a532a9ed1c05c23143c47e85b4b06aabca2d5) converted the results to candidate-aligned values. Its parent has the same source tree as the chart revision. The fix and the [later checkout](https://github.com/electionscience/vse-sim/tree/558e6568f0aa2abe6d76234e4916b31d8abc9669) gave identical output CSVs in our runs.

**Same seed does not guarantee identical voters across code revisions.** Only 10 of the 15,000 utility matrices matched at corresponding positions, the first election of each chunk. That also gives a reason to expect small differences in the honest result. This comparison measures what the two versions produce. To isolate a polling change on exactly the same voters, freeze the electorates and random choices before applying either strategy.

## What Rust checked independently

We exported the synthetic candidate utilities, the ballots presented to the counter and the expected outputs from each revision. A separate [Rust counter](examples/recount_vse.rs) converted the appropriate representation, recounted every round, computed mean utility from each voter’s values, and compared winner IDs and satisfaction scores. The comparison checked **75,000 results per revision**. Every winner matched and each normalized value agreed within an absolute tolerance of 0.000000001.

The recount follows VSE Sim’s tie convention for this replication. At a positive tie for last it eliminates the smallest candidate index. Zero-vote eliminations cannot change the winner on these complete rankings. The [five-method pilot](PILOT.md) stops at a tied elimination instead.

VSE Sim still generated the voters, polling information and tactical ballots. A recount cannot check whether those behavioral assumptions are realistic. The strategic share is a scenario parameter. A VSE score of 77% does not mean that 77% of voters are happy or that 77% of attempts at strategy succeeded.

## Two ways to average satisfaction

**Utility** is the model’s numerical value for getting a particular candidate. Let W be the winner’s average utility across voters, B the highest average among the candidates and R the average of all candidates’ averages. Choosing a candidate uniformly at random has expected utility R.

The [published runner](https://github.com/electionscience/vse-sim/blob/558e6568f0aa2abe6d76234e4916b31d8abc9669/scripts/recalculate_irv_pages.py) averages **(W − R) / (B − R)** across elections, using zero for a fully flat field. The [historical R analysis](https://github.com/electionscience/vse-sim/blob/558e6568f0aa2abe6d76234e4916b31d8abc9669/analysis/vse_check.R) instead divides **sum(W − R) by sum(B − R)**. The latter weights elections with bigger potential gains more heavily. If the total potential gain is zero, the pooled ratio is undefined. Both approaches can yield a negative value.

Suppose two elections have potential gains of 1 and 9. The method gains 1 in the first and 0 in the second. Averaging 100% and 0% gives **50%**. Pooling the gains gives **1/10 = 10%**. Using the later fully strategic run, the two choices give **77.28%** and **81.15%**, respectively. Specify the statistic before comparing studies. [VSE Sim’s FAQ](https://electionscience.github.io/vse-sim/) explains the random and best-candidate baselines.

## Repeat the check

Use Rust, Git and uv. These commands keep the synthetic exports in a temporary directory. Run them from the Election Search root. Our upstream runs used CPython 3.14.2, NumPy 2.5.1 and SciPy 1.18.0 in locked environments. The chart and later runs use about 400 MB of temporary data together.

```sh
work="$(mktemp -d)"
git clone https://github.com/electionscience/vse-sim.git "$work/vse"
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1
for revision in 38516893a05d566c1eb4a307c19fd993f9e5ff71 ac1a532a9ed1c05c23143c47e85b4b06aabca2d5 558e6568f0aa2abe6d76234e4916b31d8abc9669
do
  git -C "$work/vse" checkout --detach "$revision"
  (cd "$work/vse" && uv run --frozen --no-dev python scripts/recalculate_irv_pages.py --elections 15000 --workers 10 --output "$work/$revision.csv")
  if [ "$revision" != "ac1a532a9ed1c05c23143c47e85b4b06aabca2d5" ]
  then
    "$work/vse/.venv/bin/python" -B tools/export_vse.py "$work/vse" "$work/$revision"
    cargo run --locked --release --example recount_vse -- "$work/$revision"
  fi
done
```

[Export adapter](tools/export_vse.py) · [Five-method strategy experiment](STRATEGY.md) · [Study design](STUDIES.md)
