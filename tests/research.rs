use election_search::{
    Kind, Profile, count,
    exact::enumerate,
    study::{Event, Model, Plan, Verdict, run, sample, verdict},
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
    };
    let r = count(&weak, 3).unwrap();
    assert!(!r.decisions[1].available());
    assert_eq!(r.robin.len(), 3);
    assert_eq!(r.decisions[2].winner, None);
    let p = Profile {
        kind: Kind::Choices,
        candidates: 3,
        rows: vec![vec![0], vec![0], vec![1], vec![1], vec![2]],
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
fn trial_verdicts_add_up_to_the_report() {
    for (model, event, candidates, voters) in [
        (Model::StrictStars, Event::Reversal, 3, 17),
        (Model::StrictStars, Event::CondorcetMiss, 4, 17),
        (Model::Stars, Event::Tie, 3, 18),
        (Model::Rankings, Event::Upward, 3, 17),
        (Model::StrictStars, Event::Removal, 4, 9),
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
