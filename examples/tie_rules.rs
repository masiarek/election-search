//! Settle every tie, then compare STAR with three ways to run RCV-IRV on the same stars.
//! Uses the trials in reference/benchmarks.json, so both studies see identical voters.
//! Run with cargo run --locked --release --example tie_rules > reference/tie_rules.json
use election_search::{
    Profile, count,
    study::{Model, Plan, sample},
};
use serde::Serialize;
use star_tabulation::{Ballot, Contest, TieFloor, tabulate};
use std::thread;

const TRIALS: usize = 10000;
const SEED: u64 = 42;
const VOTERS: [usize; 7] = [3, 5, 7, 9, 11, 17, 101];
/// Divisible by every group size from 1 to 10, so split votes stay whole numbers.
const WHOLE: usize = 2520;

/// One drawn order of the candidates per trial, earliest wins. STAR and every RCV-IRV
/// variant share it. It is separate from the stream that draws the ballots.
fn lots(n: usize, trial: usize) -> Vec<usize> {
    let mut state = 0x7469_6573 ^ ((trial as u64) << 8) ^ n as u64;
    let mut next = || {
        state = state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    };
    let mut order: Vec<usize> = (0..n).collect();
    for i in (1..n).rev() {
        order.swap(i, (next() % (i as u64 + 1)) as usize);
    }
    order
}

fn star(p: &Profile, lots: &[usize]) -> usize {
    let ballots = p
        .rows
        .iter()
        .map(|r| Ballot::new(r.iter().map(|&s| s as u32).collect()))
        .collect();
    let contest = Contest::new(p.candidates, ballots);
    tabulate(&contest.with_floor(TieFloor::LotOrder(lots.to_vec())))
        .expect("lots settle every tie")
        .winner
}

/// How a ballot counts when several remaining candidates share its top score.
#[derive(Clone, Copy)]
enum Equal<'a> {
    /// One full vote for whoever comes first in a supplied strict ranking.
    Ranked(&'a [Vec<usize>]),
    /// One full vote for each of them (Approval-IRV).
    Each,
    /// One vote shared equally among them (Split-IRV).
    Shared,
}

/// Remove the lowest tally each round. A tie for last removes the latest lot.
fn irv(rows: &[Vec<usize>], n: usize, equal: Equal, lots: &[usize]) -> usize {
    let mut active: Vec<usize> = lots.to_vec();
    while active.len() > 1 {
        let mut tally = vec![0; n];
        for (v, row) in rows.iter().enumerate() {
            if let Equal::Ranked(orders) = equal {
                let top = orders[v].iter().find(|c| active.contains(c)).unwrap();
                tally[*top] += WHOLE;
                continue;
            }
            let high = active.iter().map(|&c| row[c]).max().unwrap();
            let tied = active.iter().filter(|&&c| row[c] == high).count();
            let share = match equal {
                Equal::Shared => WHOLE / tied,
                _ => WHOLE,
            };
            for &c in active.iter().filter(|&&c| row[c] == high) {
                tally[c] += share;
            }
        }
        let low = active.iter().map(|&c| tally[c]).min().unwrap();
        let out = active.iter().rposition(|&c| tally[c] == low).unwrap();
        active.remove(out);
    }
    active[0]
}

#[derive(Default, Serialize)]
struct Row {
    /// Trials the published study could use, and the disagreements among them.
    both_decided: usize,
    decided_different: usize,
    /// STAR and RCV-IRV disagree with every tie settled, out of all trials.
    ranked: usize,
    each: usize,
    shared: usize,
    /// Same as ranked, for only the trials the published study left out.
    left_out_different: usize,
}

fn run(candidates: usize, voters: usize) -> serde_json::Value {
    let mut models = vec![Model::SeededStars, Model::Spatial];
    if candidates <= 6 {
        models.push(Model::StrictStars);
    }
    let mut results = serde_json::Map::new();
    for model in models {
        let plan = Plan {
            model,
            candidates,
            voters,
            trials: TRIALS,
            seed: SEED,
            ..Default::default()
        };
        let mut sum = Row::default();
        for trial in 1..=TRIALS {
            let p = sample(&plan, trial).unwrap();
            let lots = lots(candidates, trial);
            let orders = p.rankings.clone().unwrap_or_else(|| {
                let sort = |row: &Vec<usize>| {
                    let mut order: Vec<usize> = (0..candidates).collect();
                    order.sort_by_key(|&c| std::cmp::Reverse(row[c]));
                    order
                };
                p.rows.iter().map(sort).collect()
            });
            let s = star(&p, &lots);
            let ranked = irv(&p.rows, candidates, Equal::Ranked(&orders), &lots);
            let each = irv(&p.rows, candidates, Equal::Each, &lots);
            let shared = irv(&p.rows, candidates, Equal::Shared, &lots);
            let original = count(&p, plan.cutoff).unwrap().decisions;
            match (original[0].winner, original[1].winner) {
                (Some(a), Some(b)) => {
                    // Settling ties must never change a result that had none.
                    assert_eq!((a, b), (s, ranked));
                    sum.both_decided += 1;
                    sum.decided_different += usize::from(a != b);
                }
                _ => sum.left_out_different += usize::from(s != ranked),
            }
            sum.ranked += usize::from(s != ranked);
            sum.each += usize::from(s != each);
            sum.shared += usize::from(s != shared);
        }
        let name = serde_json::to_value(model).unwrap();
        results.insert(name.as_str().unwrap().into(), serde_json::json!(sum));
    }
    serde_json::json!({"candidates": candidates, "voters": voters, "models": results})
}

fn main() {
    let handles: Vec<_> = (3..=10)
        .map(|c| thread::spawn(move || VOTERS.map(|v| run(c, v))))
        .collect();
    let cells: Vec<_> = handles
        .into_iter()
        .flat_map(|h| h.join().unwrap())
        .collect();
    println!("{{\"seed\":{SEED},\"trials\":{TRIALS},\"cells\":[");
    for (i, cell) in cells.iter().enumerate() {
        println!("{}{}", if i == 0 { "" } else { "," }, cell);
    }
    println!("]}}");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn equal_top_scores() {
        // Two voters give A and B five stars, one gives B and C five, two back C alone.
        let rows = vec![
            vec![5, 5, 0],
            vec![5, 5, 0],
            vec![0, 5, 5],
            vec![0, 0, 5],
            vec![0, 0, 5],
        ];
        let lots = [0, 1, 2];
        // Full votes: A 2, B 3, C 3. A leaves. B and C are left with B 3, C 3.
        // The lot keeps B. Shared votes: A 1, B 1.5, C 2.5, then B 2.5, C 2.5.
        assert_eq!(irv(&rows, 3, Equal::Each, &lots), 1);
        assert_eq!(irv(&rows, 3, Equal::Shared, &lots), 1);
        // Ranking A first on both shared ballots eliminates B instead, and C wins.
        let orders = vec![
            vec![0, 1, 2],
            vec![0, 1, 2],
            vec![2, 1, 0],
            vec![2, 0, 1],
            vec![2, 0, 1],
        ];
        assert_eq!(irv(&rows, 3, Equal::Ranked(&orders), &lots), 2);
    }

    #[test]
    fn distinct_scores_leave_nothing_to_choose() {
        let plan = Plan {
            candidates: 5,
            voters: 9,
            ..Default::default()
        };
        for trial in 1..=200 {
            let p = sample(&plan, trial).unwrap();
            let lots = lots(5, trial);
            let each = irv(&p.rows, 5, Equal::Each, &lots);
            assert_eq!(each, irv(&p.rows, 5, Equal::Shared, &lots));
        }
    }
}
