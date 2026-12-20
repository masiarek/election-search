//! Exact STAR vs RCV-IRV results for three named candidates and five voters.
//! Run with cargo run --release --locked --example five_voters.
use election_search::{Kind, Profile, count};
use std::collections::BTreeMap;

const ORDERS: [[usize; 3]; 6] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
];

#[derive(Default)]
struct Totals {
    profiles: [u64; 3],
    ordered: [u64; 3],
}

fn tally(first: usize, rows: &[Vec<usize>], relabel: &[[usize; 6]]) -> Totals {
    let mut total = Totals::default();
    let mut p = Profile {
        candidates: 3,
        kind: Kind::Scores,
        rows: vec![vec![0; 3]; 5],
        rankings: None,
    };
    p.rows[0].copy_from_slice(&rows[first]);
    for b in first..rows.len() {
        p.rows[1].copy_from_slice(&rows[b]);
        for c in b..rows.len() {
            p.rows[2].copy_from_slice(&rows[c]);
            for d in c..rows.len() {
                p.rows[3].copy_from_slice(&rows[d]);
                for (e, last) in rows.iter().enumerate().skip(d) {
                    let ids = [first, b, c, d, e];
                    // Keep just the lexicographically smallest relabeling. A
                    // different permutation can tie for the smallest ballot
                    // only if the first two ballots use the same score levels.
                    if b < first + 6
                        && (1..6).any(|k| {
                            let mut other = ids.map(|i| relabel[i][k]);
                            other.sort_unstable();
                            other < ids
                        })
                    {
                        continue;
                    }
                    p.rows[4].copy_from_slice(last);
                    let r = count(&p, 3).unwrap();
                    let category = match (r.decisions[0].winner, r.decisions[1].winner) {
                        (Some(a), Some(b)) => usize::from(a != b),
                        _ => 2,
                    };
                    // Each relabeling orbit has size six. A nonidentity swap
                    // or rotation partitions strict rows into pairs or triples,
                    // so cannot fix a multiset of five rows.
                    let mut weight = 120;
                    for group in ids.chunk_by(|a, b| a == b) {
                        weight /= [1, 1, 2, 6, 24, 120][group.len()];
                    }
                    total.profiles[category] += 6;
                    total.ordered[category] += 6 * weight;
                }
            }
        }
    }
    total
}

fn main() {
    let mut rows = Vec::new();
    for a in 0..4 {
        for b in a + 1..5 {
            for c in b + 1..6 {
                let scores = [a, b, c];
                for order in ORDERS {
                    rows.push(order.map(|i| scores[i]).to_vec());
                }
            }
        }
    }
    let index: BTreeMap<_, _> = rows
        .iter()
        .enumerate()
        .map(|(i, r)| (r.clone(), i))
        .collect();
    let relabel: Vec<_> = rows
        .iter()
        .map(|r| ORDERS.map(|order| index[&order.map(|i| r[i]).to_vec()]))
        .collect();
    // A representative starts with the lowest orientation of its first
    // triple. The rows are sorted by triple first and orientation second.
    let mut totals = Totals::default();
    std::thread::scope(|scope| {
        let jobs: Vec<_> = (0..rows.len())
            .step_by(6)
            .map(|i| {
                let rows = &rows;
                let relabel = &relabel;
                scope.spawn(move || tally(i, rows, relabel))
            })
            .collect();
        for job in jobs {
            let t = job.join().unwrap();
            for i in 0..3 {
                totals.profiles[i] += t.profiles[i];
                totals.ordered[i] += t.ordered[i];
            }
        }
    });
    assert_eq!(totals.profiles.iter().sum::<u64>(), 225_150_024);
    assert_eq!(totals.ordered.iter().sum::<u64>(), 120u64.pow(5));
    assert_eq!(totals.profiles, [210_762_912, 14_149_812, 237_300]);
    assert_eq!(totals.ordered, [23_282_422_140, 1_573_497_420, 27_280_440]);
    println!("Outcome      Profiles     Ordered ballots");
    for (i, label) in ["Agree", "Disagree", "Unresolved"].iter().enumerate() {
        println!(
            "{label:<12} {:>10} {:>18}",
            totals.profiles[i], totals.ordered[i]
        );
    }
}
