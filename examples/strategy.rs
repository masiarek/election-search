//! One designated voter per synthetic election. See RESEARCH.md for denominators.
use election_search::{
    Kind, METHODS, Profile, count,
    study::{Plan, sample},
};
use serde::Serialize;

#[derive(Default, Serialize)]
struct Stats {
    baseline_decided: usize,
    opportunity: usize,
    ambiguous_poll: usize,
    unchanged_ballot: usize,
    attempted: usize,
    unresolved: usize,
    benefit: usize,
    harm: usize,
    unchanged_result: usize,
    first_benefit: Option<Witness>,
    first_harm: Option<Witness>,
}

#[derive(Serialize)]
struct Witness {
    trial: usize,
    poll: [usize; 3],
    first_row: Vec<usize>,
    edited: Vec<usize>,
    before: usize,
    after: usize,
}

fn ballot(method: usize, scores: &[usize]) -> Vec<usize> {
    let mut order = vec![0, 1, 2];
    order.sort_by_key(|&c| std::cmp::Reverse(scores[c]));
    match method {
        0 => scores.to_vec(),
        1 | 2 => order,
        3 => scores.iter().map(|&s| usize::from(s >= 3)).collect(),
        4 => vec![order[0]],
        _ => unreachable!(),
    }
}
fn alternatives(method: usize) -> Vec<Vec<usize>> {
    match method {
        0 => (0..216).map(|x| vec![x / 36, x / 6 % 6, x % 6]).collect(),
        1 | 2 => vec![
            vec![0, 1, 2],
            vec![0, 2, 1],
            vec![1, 0, 2],
            vec![1, 2, 0],
            vec![2, 0, 1],
            vec![2, 1, 0],
        ],
        3 => (0..8).map(|x| vec![x / 4, x / 2 % 2, x % 2]).collect(),
        4 => vec![vec![0], vec![1], vec![2]],
        _ => unreachable!(),
    }
}

fn tactic(method: usize, mut row: Vec<usize>, fav: usize, other: usize) -> Vec<usize> {
    match method {
        0 | 3 => {
            row[fav] = if method == 0 { 5 } else { 1 };
            row[other] = 0;
        }
        1 | 2 => {
            row.retain(|&i| i != fav);
            row.insert(0, fav);
        }
        4 => row[0] = fav,
        _ => unreachable!(),
    }
    row
}

fn main() {
    let plan = Plan::default();
    let mut results = std::collections::BTreeMap::new();
    for (method, kind) in [
        Kind::Scores,
        Kind::Rankings,
        Kind::Rankings,
        Kind::Approvals,
        Kind::Choices,
    ]
    .into_iter()
    .enumerate()
    {
        let mut stats = Stats::default();
        let options = alternatives(method);
        let elect = |p: &Profile| count(p, 3).unwrap().decisions[method].winner;
        for trial in 1..=plan.trials {
            let source = sample(&plan, trial).unwrap();
            let u = &source.rows[0];
            let mut p = Profile {
                candidates: 3,
                kind,
                rows: source.rows.iter().map(|r| ballot(method, r)).collect(),
                rankings: None,
            };
            let Some(w) = elect(&p) else { continue };
            stats.baseline_decided += 1;
            let original = p.rows[0].clone();
            // For a favorite winner no improvement exists. Otherwise stop on the first
            // preferred decided outcome. A tied endpoint supplies no guaranteed win.
            let opportunity = u[w] != *u.iter().max().unwrap()
                && options.iter().any(|row| {
                    p.rows[0].clone_from(row);
                    elect(&p).is_some_and(|x| u[x] > u[w])
                });
            stats.opportunity += usize::from(opportunity);
            let mut poll = [0_usize; 3];
            for respondent in &source.rows[1..6] {
                poll[ballot(4, respondent)[0]] += 1;
            }
            let mut order = [0, 1, 2];
            order.sort_by_key(|&c| std::cmp::Reverse(poll[c]));
            if poll[order[1]] == poll[order[2]] {
                stats.ambiguous_poll += 1;
                continue;
            }
            let (a, b) = (order[0], order[1]);
            let (fav, other) = if u[a] > u[b] { (a, b) } else { (b, a) };
            p.rows[0] = tactic(method, original.clone(), fav, other);
            if p.rows[0] == original {
                stats.unchanged_ballot += 1;
                continue;
            }
            stats.attempted += 1;
            let Some(x) = elect(&p) else {
                stats.unresolved += 1;
                continue;
            };
            let witness = || Witness {
                trial,
                poll,
                first_row: original,
                edited: p.rows[0].clone(),
                before: w,
                after: x,
            };
            match u[x].cmp(&u[w]) {
                std::cmp::Ordering::Equal => stats.unchanged_result += 1,
                std::cmp::Ordering::Greater => {
                    assert!(opportunity);
                    stats.benefit += 1;
                    stats.first_benefit.get_or_insert_with(witness);
                }
                std::cmp::Ordering::Less => {
                    stats.harm += 1;
                    stats.first_harm.get_or_insert_with(witness);
                }
            }
        }
        assert_eq!(
            stats.baseline_decided,
            stats.ambiguous_poll + stats.unchanged_ballot + stats.attempted
        );
        assert_eq!(
            stats.attempted,
            stats.unresolved + stats.unchanged_result + stats.benefit + stats.harm
        );
        results.insert(METHODS[method], stats);
    }
    println!("{}", serde_json::to_string_pretty(&results).unwrap());
}
