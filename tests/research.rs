use election_search::{
    Kind, Profile, count,
    exact::enumerate,
    study::{Event, Model, Plan, Verdict, completions, run, run_on, sample, verdict},
};
use serde::Deserialize;

#[derive(Deserialize)]
struct Case {
    id: String,
    rows: Vec<Vec<Option<usize>>>,
    winner: usize,
    totals: Vec<usize>,
    finalists: [usize; 2],
    votes: [u64; 3],
    lot: Option<String>,
}

fn score_case(i: usize) -> Profile {
    let mut cases: Vec<Case> =
        serde_json::from_str(include_str!("../reference/star.json")).unwrap();
    let case = cases.remove(i - 1);
    // Only the marked blank in C11 uses the source's explicit blank-as-zero convention.
    let rows = case
        .rows
        .into_iter()
        .map(|row| {
            row.into_iter()
                .map(|v| {
                    v.unwrap_or_else(|| {
                        assert_eq!(case.id, "C11");
                        0
                    })
                })
                .collect()
        })
        .collect();
    Profile {
        kind: Kind::Scores,
        candidates: case.totals.len(),
        rows,
        rankings: None,
    }
}

#[test]
fn pinned_library_c01_to_c12() {
    let cases: Vec<Case> = serde_json::from_str(include_str!("../reference/star.json")).unwrap();
    assert_eq!(cases.len(), 12);
    for (i, case) in cases.into_iter().enumerate() {
        assert_eq!(case.id, format!("C{:02}", i + 1));
        let output = count(&score_case(i + 1), 3).unwrap();
        assert_eq!(output.stars, case.totals);
        let d = &output.decisions[0];
        if case.lot.is_some() {
            assert!(d.winner.is_none() && d.tiebreaks.last().unwrap().contains("lot needed"));
        } else {
            assert_eq!(d.winner, Some(case.winner));
        }
        if case.lot.as_deref() == Some("finalists") {
            assert!(output.finalists.is_none() && output.runoff.is_none());
            continue;
        }
        let [a, b] = output.finalists.unwrap();
        let [x, y, k] = output.runoff.unwrap();
        if [a, b] == case.finalists {
            assert_eq!([x, y, k], case.votes);
        } else {
            assert_eq!([b, a], case.finalists);
            assert_eq!([y, x, k], case.votes);
        }
    }
}

fn ranked(groups: &[(usize, &[usize])]) -> Profile {
    Profile {
        kind: Kind::Rankings,
        candidates: groups[0].1.len(),
        rows: groups
            .iter()
            .flat_map(|(n, r)| std::iter::repeat_n(r.to_vec(), *n))
            .collect(),
        rankings: None,
    }
}

#[test]
fn other_library_cases_c13_to_c20() {
    let approval = Profile {
        kind: Kind::Approvals,
        candidates: 3,
        rows: vec![
            vec![1, 1, 0],
            vec![0, 1, 1],
            vec![1, 1, 0],
            vec![0, 1, 0],
            vec![1, 0, 1],
        ],
        rankings: None,
    };
    assert_eq!(count(&approval, 3).unwrap().approvals, [3, 4, 2]);
    for (a, b, c, expected) in [(12, 12, 10, 0), (16, 8, 10, 2), (2, 4, 5, 1)] {
        let x = count(
            &ranked(&[(a, &[0, 1, 2]), (b, &[1, 2, 0]), (c, &[2, 0, 1])]),
            3,
        )
        .unwrap();
        if c == 5 {
            assert_eq!(x.decisions[2].winner, Some(2));
            assert_eq!(x.robin[1][2], Some(6))
        } else {
            assert_eq!(x.decisions[1].winner, Some(expected))
        }
    }
    let r = count(
        &ranked(&[(8, &[1, 3, 2, 0]), (9, &[2, 0, 1, 3]), (9, &[0, 1, 2, 3])]),
        3,
    )
    .unwrap();
    assert_eq!(r.decisions[2].winner, Some(0));
    assert_eq!(r.robin[1], [Some(2), Some(-2), Some(0), None]);
    let r = count(
        &ranked(&[(2, &[0, 1, 2]), (1, &[1, 0, 2]), (1, &[2, 1, 0])]),
        3,
    )
    .unwrap();
    assert_eq!(r.decisions[1].winner, None);
    let weak = Profile {
        kind: Kind::Scores,
        candidates: 3,
        rows: vec![vec![5, 5, 0], vec![5, 5, 0], vec![4, 3, 1], vec![3, 4, 1]],
        rankings: None,
    };
    let r = count(&weak, 3).unwrap();
    assert!(!r.decisions[1].available());
    assert_eq!(r.robin.len(), 3);
    assert_eq!(r.decisions[2].winner, None);
    let p = Profile {
        kind: Kind::Choices,
        candidates: 3,
        rows: vec![vec![0], vec![0], vec![1], vec![1], vec![2]],
        rankings: None,
    };
    let r = count(&p, 3).unwrap();
    assert_eq!(r.first, [2, 2, 1]);
    assert!(r.decisions[4].winner.is_none());
}

#[test]
fn same_orders_different_stars() {
    let mut p = score_case(1);
    let x = count(&p, 3).unwrap();
    assert_eq!(
        x.decisions.map(|d| d.winner),
        [Some(1), Some(0), Some(1), Some(1), Some(0)]
    );
    assert_eq!(count(&p, 4).unwrap().approvals, [4, 2, 3]);
    for row in &mut p.rows {
        if row[1] == 3 {
            row[1] = 1;
        }
    }
    let y = count(&p, 3).unwrap();
    assert_eq!(x.pairs, y.pairs);
    assert_eq!(x.rounds, y.rounds);
    assert_eq!(y.decisions[0].winner, Some(0));
}

#[test]
fn failure_and_control() {
    let p = score_case(3);
    let r = count(&p, 3).unwrap();
    assert_eq!(
        (r.condorcet, r.majority, r.decisions[0].winner),
        (Some(0), Some(0), Some(1))
    );
    for (remove, expect) in [(2, 0), (0, 0)] {
        let mut q = p.clone();
        q.candidates = 2;
        for row in &mut q.rows {
            row.remove(remove);
        }
        let new = count(&q, 3).unwrap().decisions[0].winner.unwrap();
        assert_eq!(new, expect);
        assert_eq!(
            new + usize::from(new >= remove),
            if remove == 2 { 0 } else { 1 }
        );
    }
}

#[test]
fn exact_counts_and_directions() {
    let t = enumerate(9, 3).unwrap();
    assert_eq!(
        (t.patterns, t.ordered, t.irv_decided),
        (2002, 10077696, 9217536)
    );
    assert_eq!(
        (t.different, t.both_decided, t.different_plain, t.both_plain),
        (446040, 9013416, 154980, 8646756)
    );
    let t = enumerate(17, 3).unwrap();
    assert_eq!(
        (t.irv_decided, t.upward, t.downward, t.overlap),
        (14999548723200, 772851695616, 72631278720, 0)
    );
    for (cases, up) in [(t.raises, true), (t.drops, false)] {
        assert_eq!(cases.len(), 3);
        for (p, q) in cases {
            let a = count(&p, 3).unwrap().decisions[1].winner.unwrap();
            let b = count(&q, 3).unwrap().decisions[1].winner.unwrap();
            assert_ne!(a, b);
            let x = if up { a } else { b };
            for (before, after) in p.rows.iter().zip(&q.rows) {
                assert!(
                    before
                        .iter()
                        .filter(|&&i| i != x)
                        .eq(after.iter().filter(|&&i| i != x))
                );
                if before != after {
                    assert_eq!(
                        before.iter().position(|&i| i == x) > after.iter().position(|&i| i == x),
                        up
                    );
                }
            }
        }
    }
}

#[test]
fn reproducible_trials_and_controls() {
    let mut p = Plan {
        trials: 1000,
        ..Default::default()
    };
    let a = run(p.clone()).unwrap();
    for e in &a.examples {
        assert_eq!(e.profile, sample(&p, e.trial).unwrap());
    }
    p.examples = 0;
    let b = run(p.clone()).unwrap();
    assert!(b.examples.is_empty());
    assert_eq!(
        (a.selected.hits, a.selected.eligible),
        (b.selected.hits, b.selected.eligible)
    );
    for v in a.comparisons.values() {
        assert_eq!(
            v.decided.eligible + v.neither + v.left_only + v.right_only,
            1000
        );
    }
    p.model = Model::Rankings;
    p.event = Event::Upward;
    assert!(run(p.clone()).unwrap().selected.hits > 0);
    p.event = Event::Downward;
    assert!(run(p.clone()).unwrap().selected.hits > 0);
    p.candidates = 4;
    assert!(run(p).is_err());
}

#[test]
fn never_infer_a_strict_order_from_ties() {
    assert!(count(&ranked(&[(1, &[0, 0, 1])]), 3).is_err());
    let mut p = score_case(1);
    p.rows[0][0] = 6;
    assert!(count(&p, 3).is_err());
    let r = run(Plan {
        model: Model::Stars,
        candidates: 7,
        trials: 8,
        ..Default::default()
    })
    .unwrap();
    assert_eq!(r.selected.percent, None);
    assert!(
        run(Plan {
            candidates: 7,
            ..Default::default()
        })
        .is_err()
    );
    assert!(
        run(Plan {
            model: Model::Rankings,
            pair: [0, 1],
            ..Default::default()
        })
        .is_err()
    );
}

#[test]
fn seeded_orders_preserve_stars_and_check_the_ambiguous_choices() {
    let mut plan = Plan {
        model: Model::SeededStars,
        voters: 5,
        pair: [0, 1],
        ..Default::default()
    };
    for trial in 1..=120 {
        let p = sample(&plan, trial).unwrap();
        let raw = sample(
            &Plan {
                model: Model::Stars,
                ..plan.clone()
            },
            trial,
        )
        .unwrap();
        assert_eq!(p.rows, raw.rows);
        let (a, b) = (count(&p, 3).unwrap(), count(&raw, 3).unwrap());
        assert_eq!(a.decisions[0], b.decisions[0]);
        assert_eq!((a.finalists, a.runoff), (b.finalists, b.runoff));
        let t = completions(&plan, trial).unwrap().unwrap();
        assert!(t.winners[a.decisions[1].winner.unwrap()] > 0);
    }
    let p = sample(&plan, 116).unwrap();
    assert_eq!(p.rows[3], [5, 4, 5]);
    assert_eq!(p.rankings.unwrap()[3], [2, 0, 1]);
    for (trial, winners) in [(16, [3, 1, 0]), (99, [2, 0, 0]), (116, [1, 0, 1])] {
        let t = completions(&plan, trial).unwrap().unwrap();
        assert_eq!(t.winners, winners);
        assert_eq!(t.unresolved, 0);
    }
    plan.candidates = 4;
    let t = completions(&plan, 1).unwrap().unwrap();
    assert_eq!(t.winners, [0, 4, 0, 0]);
    assert_eq!(t.unresolved, 4);
    plan.voters = 101;
    assert!(completions(&plan, 1).unwrap().is_none());
}

#[test]
fn three_winners_need_three_distinct_decisions() {
    let mut p = Plan {
        event: Event::ThreeWinners,
        voters: 5,
        ..Default::default()
    };
    // Trial 73 has both a cutoff tie in STAR and a majority cycle.
    let x = count(&sample(&p, 73).unwrap(), 3).unwrap();
    assert_eq!(x.stars, [16, 15, 15]);
    assert_eq!(x.finalists, Some([0, 2]));
    assert_eq!(x.runoff, Some([3, 2, 0]));
    assert_eq!(x.robin[1], [Some(-2), Some(2), Some(0)]);
    assert_eq!(
        x.decisions.map(|d| d.winner)[..3],
        [Some(0), Some(2), Some(1)]
    );
    assert_eq!(verdict(&p, 73).unwrap(), Verdict::Hit);
    assert_eq!(verdict(&p, 3).unwrap(), Verdict::Miss);
    assert_eq!(verdict(&p, 4439).unwrap(), Verdict::Hit);
    p.no_tiebreaks = true;
    for id in [73, 4439] {
        assert!(matches!(verdict(&p, id).unwrap(), Verdict::Excluded(_)));
    }
    p.candidates = 4;
    p.voters = 11;
    assert_eq!(verdict(&p, 3844).unwrap(), Verdict::Hit);
    let x = count(&sample(&p, 3844).unwrap(), 3).unwrap();
    assert_eq!(x.condorcet, Some(3));
    assert_eq!(
        x.decisions.map(|d| d.winner)[..3],
        [Some(0), Some(1), Some(3)]
    );
    p.model = Model::Rankings;
    assert!(verdict(&p, 1).is_err());
    p.model = Model::StrictStars;
    p.candidates = 2;
    assert!(verdict(&p, 1).is_err());
}

#[test]
fn trial_verdicts_add_up_to_the_report() {
    for (model, event, candidates, voters) in [
        (Model::StrictStars, Event::ThreeWinners, 3, 5),
        (Model::Stars, Event::ThreeWinners, 3, 5),
        (Model::StrictStars, Event::Reversal, 3, 17),
        (Model::StrictStars, Event::CondorcetMiss, 4, 17),
        (Model::Stars, Event::Tie, 3, 18),
        (Model::Rankings, Event::Upward, 3, 17),
        (Model::StrictStars, Event::Removal, 4, 9),
        (Model::Spatial, Event::CondorcetMiss, 8, 17),
        (Model::Spatial, Event::Removal, 4, 9),
        (Model::Clustered, Event::CondorcetMiss, 8, 17),
        (Model::Map, Event::Removal, 4, 9),
    ] {
        let plan = Plan {
            model,
            event,
            candidates,
            voters,
            trials: 400,
            pair: [0, 2],
            ..Default::default()
        };
        let report = run(plan.clone()).unwrap();
        let (mut hits, mut eligible) = (0, 0);
        let mut reasons = std::collections::BTreeMap::new();
        for id in 1..=plan.trials {
            match verdict(&plan, id).unwrap() {
                Verdict::Hit => (hits, eligible) = (hits + 1, eligible + 1),
                Verdict::Miss => eligible += 1,
                Verdict::Excluded(why) => *reasons.entry(why.to_string()).or_insert(0) += 1,
            }
        }
        assert_eq!(
            (hits, eligible),
            (report.selected.hits, report.selected.eligible)
        );
        assert_eq!(reasons, report.reasons);
    }
    assert!(verdict(&Plan::default(), 0).is_err());
}

fn spatial(candidates: usize, voters: usize, event: Event, method: usize) -> Plan {
    Plan {
        model: Model::Spatial,
        candidates,
        voters,
        event,
        pair: [method, 0],
        trials: 1000,
        examples: 0,
        ..Default::default()
    }
}

#[test]
fn spatial_ballots_follow_distance() {
    // Pinned so that a change to the generator cannot pass unnoticed.
    let p = sample(&spatial(3, 5, Event::Different, 1), 1).unwrap();
    assert_eq!(
        p.rows,
        [[5, 0, 2], [0, 5, 4], [0, 3, 5], [0, 2, 5], [5, 0, 4]]
    );
    assert_eq!(
        p.rankings.unwrap(),
        [[0, 2, 1], [1, 2, 0], [2, 1, 0], [2, 1, 0], [0, 2, 1]]
    );
    for candidates in [2, 3, 6, 10, 26] {
        let plan = spatial(candidates, 31, Event::Different, 1);
        for trial in 1..=50 {
            let p = sample(&plan, trial).unwrap();
            let orders = p.rankings.as_ref().unwrap();
            assert_eq!((p.kind, orders.len()), (Kind::Scores, 31));
            for (row, order) in p.rows.iter().zip(orders) {
                // Nearest 5 stars, farthest 0, never more stars for a farther candidate.
                assert_eq!((row[order[0]], row[order[candidates - 1]]), (5, 0));
                assert!(order.windows(2).all(|w| row[w[0]] >= row[w[1]]));
            }
            count(&p, 3).unwrap();
        }
    }
}

#[test]
fn map_ballots_follow_distance() {
    // Pinned so that a change to either generator cannot pass unnoticed.
    let first = |model| {
        let plan = Plan {
            model,
            ..spatial(3, 5, Event::Different, 1)
        };
        let p = sample(&plan, 1).unwrap();
        (p.rows, p.rankings.unwrap())
    };
    assert_eq!(
        first(Model::Clustered),
        (
            vec![
                vec![5, 3, 0],
                vec![4, 5, 0],
                vec![1, 5, 0],
                vec![0, 5, 1],
                vec![5, 3, 0]
            ],
            vec![
                vec![0, 1, 2],
                vec![1, 0, 2],
                vec![1, 0, 2],
                vec![1, 2, 0],
                vec![0, 1, 2]
            ]
        )
    );
    assert_eq!(
        first(Model::Map),
        (
            vec![
                vec![3, 5, 0],
                vec![2, 0, 5],
                vec![3, 5, 0],
                vec![2, 5, 0],
                vec![1, 0, 5]
            ],
            vec![
                vec![1, 0, 2],
                vec![2, 0, 1],
                vec![1, 0, 2],
                vec![1, 0, 2],
                vec![2, 0, 1]
            ]
        )
    );
    for model in [Model::Clustered, Model::Map] {
        for candidates in [2, 3, 6, 10, 26] {
            let plan = Plan {
                model,
                ..spatial(candidates, 31, Event::Different, 1)
            };
            for trial in 1..=50 {
                let p = sample(&plan, trial).unwrap();
                let orders = p.rankings.as_ref().unwrap();
                assert_eq!((p.kind, orders.len()), (Kind::Scores, 31));
                for (row, order) in p.rows.iter().zip(orders) {
                    // Nearest 5 stars, farthest 0, never more stars for a farther candidate.
                    assert_eq!((row[order[0]], row[order[candidates - 1]]), (5, 0));
                    assert!(order.windows(2).all(|w| row[w[0]] >= row[w[1]]));
                }
                count(&p, 3).unwrap();
            }
        }
    }
}

#[test]
fn groups_on_a_map_produce_cycles_between_the_line_and_uniform_rankings() {
    // Ranked Robin elects any Condorcet winner, so its exclusions count the cycles.
    let cycles = |model| {
        let plan = Plan {
            model,
            ..spatial(10, 101, Event::CondorcetMiss, 2)
        };
        let r = run(plan).unwrap();
        assert_eq!(r.selected.hits, 0);
        r.plan.trials - r.selected.eligible
    };
    let line = cycles(Model::Spatial);
    let groups = cycles(Model::Clustered);
    let uniform = cycles(Model::Rankings);
    assert_eq!(line, 0);
    assert!(groups > 0 && 10 * groups < uniform, "{groups} vs {uniform}");
}

#[test]
fn spatial_worked_examples_match_the_rankings_and_scores() {
    // SPATIAL.md: three voters prefer C to A, but give both five stars.
    let p = sample(&spatial(3, 5, Event::CondorcetMiss, 0), 14).unwrap();
    let c = count(&p, 3).unwrap();
    assert_eq!(c.stars, [17, 10, 15]);
    assert_eq!((c.majority, c.condorcet), (Some(2), Some(2)));
    assert_eq!((c.pairs[2][0], c.pairs[2][1]), (3, 3));
    assert_eq!(c.finalists, Some([0, 2]));
    assert_eq!(c.runoff, Some([2, 0, 3]));
    assert_eq!(c.decisions[0].winner, Some(0));

    // The nine-voter center squeeze. B wins both head-to-head votes.
    let plan = Plan {
        trials: 1102,
        ..spatial(3, 9, Event::CondorcetMiss, 1)
    };
    let c = count(&sample(&plan, 1102).unwrap(), 3).unwrap();
    assert_eq!(c.first, [4, 2, 3]);
    assert_eq!(c.rounds[1], [Some(6), None, Some(3)]);
    assert_eq!((c.pairs[1][0], c.pairs[1][2]), (5, 6));
    assert_eq!(c.stars, [28, 29, 15]);
    assert_eq!(c.runoff, Some([5, 4, 0]));
    assert_eq!(c.approvals, [6, 6, 3]);
    assert_eq!(
        c.decisions.map(|d| d.winner),
        [Some(1), Some(0), Some(1), None, Some(0)]
    );
}

#[test]
fn spatial_odd_electorates_always_have_a_condorcet_winner() {
    // On a line, the median voter's favourite beats every rival when the voter count is odd.
    for candidates in 3..=10 {
        for voters in [17, 101] {
            let r = run(spatial(candidates, voters, Event::CondorcetMiss, 2)).unwrap();
            assert_eq!((r.selected.hits, r.selected.eligible), (0, 1000));
            // So no trial leaves any method's denominator for want of a Condorcet winner.
            assert!(r.reasons.is_empty());
            let r = run(spatial(candidates, voters, Event::CondorcetMiss, 1)).unwrap();
            assert_eq!(r.reasons.get("no Condorcet winner"), None);
            assert_eq!(
                r.selected.eligible + r.reasons.values().sum::<usize>(),
                1000
            );
        }
    }
}

#[test]
fn spatial_even_electorates_have_ties_but_no_cycles() {
    let plan = spatial(6, 10, Event::CondorcetMiss, 2);
    let mut missing = 0;
    for trial in 1..=1000 {
        let c = count(&sample(&plan, trial).unwrap(), 3).unwrap();
        let p = &c.pairs;
        // The left median voter's favourite ties or beats every rival.
        assert!((0..6).any(|i| (0..6).all(|j| p[i][j] >= p[j][i])));
        missing += usize::from(c.condorcet.is_none());
    }
    assert!(missing > 0);
}

#[test]
fn spatial_runs_are_reproducible() {
    let plan = Plan {
        examples: 3,
        ..spatial(5, 21, Event::CondorcetMiss, 1)
    };
    let a = run(plan.clone()).unwrap();
    let b = run(plan.clone()).unwrap();
    assert_eq!(
        serde_json::to_string(&a).unwrap(),
        serde_json::to_string(&b).unwrap()
    );
    assert!(a.selected.hits > 0 && !a.examples.is_empty());
    for e in &a.examples {
        assert_eq!(e.profile, sample(&plan, e.trial).unwrap());
        assert_eq!(count(&e.profile, 3).unwrap(), e.result);
    }
    let other = run(Plan { seed: 43, ..plan }).unwrap();
    assert_ne!(a.examples, other.examples);
}

#[test]
fn rankings_beside_stars_feed_the_ranked_methods() {
    let mut p = Profile {
        kind: Kind::Scores,
        candidates: 3,
        rows: vec![vec![5, 5, 0], vec![5, 5, 0], vec![0, 5, 4]],
        rankings: None,
    };
    let stars_only = count(&p, 3).unwrap();
    assert!(!stars_only.decisions[1].available() && !stars_only.decisions[4].available());
    p.rankings = Some(vec![vec![0, 1, 2], vec![1, 0, 2], vec![1, 2, 0]]);
    let r = count(&p, 3).unwrap();
    assert_eq!(
        (r.first.clone(), r.majority, r.condorcet),
        (vec![1, 2, 0], Some(1), Some(1))
    );
    assert_eq!((r.pairs[0][1], r.pairs[1][0], r.pairs[0][2]), (1, 2, 2));
    assert_eq!(r.decisions.map(|d| d.winner), [Some(1); 5]);
    assert_eq!((r.stars, r.runoff), (stars_only.stars, stars_only.runoff));
    // A ranking may order equal stars but never contradict them.
    p.rankings = Some(vec![vec![2, 0, 1], vec![1, 0, 2], vec![1, 2, 0]]);
    assert!(count(&p, 3).is_err());
    p.rankings = Some(vec![vec![0, 1, 2], vec![1, 0, 2]]);
    assert!(count(&p, 3).is_err());
    p.rankings = Some(vec![vec![0, 1, 1], vec![1, 0, 2], vec![1, 2, 0]]);
    assert!(count(&p, 3).is_err());
    let mut q = ranked(&[(1, &[0, 1, 2])]);
    q.rankings = Some(vec![vec![0, 1, 2]]);
    assert!(count(&q, 3).is_err());
}

#[test]
fn threads_never_change_a_report() {
    let plans = [
        (Model::StrictStars, Event::Reversal, 3, 17, [0, 2]),
        (Model::Stars, Event::Tie, 4, 18, [0, 0]),
        (Model::SeededStars, Event::Different, 5, 11, [0, 1]),
        (Model::Rankings, Event::Upward, 3, 17, [1, 0]),
        (Model::Spatial, Event::CondorcetMiss, 6, 101, [0, 0]),
        (Model::Clustered, Event::CondorcetMiss, 6, 101, [0, 0]),
        (Model::Map, Event::Different, 5, 21, [0, 1]),
        (Model::StrictStars, Event::Different, 5, 9, [1, 2]),
    ];
    for (model, event, candidates, voters, pair) in plans {
        let plan = Plan {
            model,
            event,
            candidates,
            voters,
            pair,
            trials: 401,
            examples: 4,
            ..Plan::default()
        };
        let single = run_on(plan.clone(), 1).unwrap();
        // At least two examples, so merging blocks has to choose between them.
        assert!(single.examples.len() >= 2, "{model:?} {event:?}");
        let one = serde_json::to_string(&single).unwrap();
        // 401 trials split unevenly; 1000 threads means one trial per block.
        for threads in [2, 7, 1000] {
            let many = serde_json::to_string(&run_on(plan.clone(), threads).unwrap()).unwrap();
            assert_eq!(one, many, "{model:?} {event:?} on {threads} threads");
        }
    }
    let bad = Plan {
        candidates: 30,
        ..Plan::default()
    };
    assert!(run_on(bad, 4).is_err());
}

#[test]
fn column_order_applies_only_to_equal_stars() {
    let mut plan = Plan {
        model: Model::LeftToRight,
        candidates: 7,
        voters: 5,
        pair: [0, 1],
        ..Default::default()
    };
    let p = sample(&plan, 9).unwrap();
    assert_eq!(p.rows[3], [2, 4, 5, 5, 4, 5, 1]);
    assert_eq!(p.rankings.as_ref().unwrap()[3], [2, 3, 5, 1, 4, 0, 6]);
    let seeded = sample(
        &Plan {
            model: Model::SeededStars,
            ..plan.clone()
        },
        9,
    )
    .unwrap();
    assert_eq!(p.rows, seeded.rows);
    let r = count(&p, 3).unwrap();
    assert_eq!(r.decisions[0], count(&seeded, 3).unwrap().decisions[0]);
    assert_eq!(r.decisions[0].winner, Some(5));
    assert_eq!(r.decisions[1].winner, Some(2));
    assert!(completions(&plan, 9).unwrap().is_none());

    plan.candidates = 3;
    let p = sample(&plan, 6).unwrap();
    let r = count(&p, 3).unwrap();
    assert_eq!(r.decisions[0].winner, Some(2));
    assert_eq!(r.decisions[1].winner, Some(0));
    let t = completions(&plan, 6).unwrap().unwrap();
    assert_eq!(t.winners, [1, 0, 7]);
    assert_eq!(t.unresolved, 0);
}
