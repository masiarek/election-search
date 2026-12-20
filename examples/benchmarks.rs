//! Paired STAR / RCV-IRV study. Keep every trial in the eligibility counts.
//! Run with cargo run --locked --release --example benchmarks > reference/benchmarks.json
use election_search::{
    Count, Profile, count,
    study::{Model, Plan, sample},
};
use serde::Serialize;
use std::{borrow::Cow, thread};

type Matrix = Vec<Vec<usize>>;

// The simulator's pair counts follow the ranking when one is supplied.
// Count the unaltered stars separately so a tie gets no preference either way.
fn score_pairs<'a>(p: &Profile, x: &'a Count) -> Cow<'a, Matrix> {
    if p.rankings.is_none() {
        return Cow::Borrowed(&x.pairs);
    }
    let mut pairs = vec![vec![0; p.candidates]; p.candidates];
    for row in &p.rows {
        for (i, &a) in row.iter().enumerate() {
            for (j, &b) in row.iter().enumerate() {
                pairs[i][j] += usize::from(a > b);
            }
        }
    }
    Cow::Owned(pairs)
}

fn condorcet(p: &Matrix) -> Option<usize> {
    (0..p.len()).find(|&i| (0..p.len()).all(|j| i == j || p[i][j] > p[j][i]))
}

// Schulze, winning votes. A direct win has the strength of its winning side.
// A path has the strength of its weakest link. Preserve every co-winner.
fn schulze(p: &Matrix) -> Vec<usize> {
    let n = p.len();
    let mut paths = p.clone();
    for i in 0..n {
        for j in 0..n {
            if p[i][j] <= p[j][i] {
                paths[i][j] = 0;
            }
        }
    }
    for k in 0..n {
        for i in 0..n {
            if paths[i][k] == 0 {
                continue;
            }
            for j in 0..n {
                if i != j {
                    paths[i][j] = paths[i][j].max(paths[i][k].min(paths[k][j]));
                }
            }
        }
    }
    (0..n)
        .filter(|&i| (0..n).all(|j| paths[i][j] >= paths[j][i]))
        .collect()
}

#[derive(Default, Serialize)]
struct Matches {
    n: usize,
    star: usize,
    irv: usize,
    different: usize,
    different_star: usize,
    different_irv: usize,
}
impl Matches {
    fn record(&mut self, s: usize, i: usize, target: Option<usize>) {
        let Some(t) = target else { return };
        self.n += 1;
        self.star += usize::from(s == t);
        self.irv += usize::from(i == t);
        if s != i {
            self.different += 1;
            self.different_star += usize::from(s == t);
            self.different_irv += usize::from(i == t);
        }
    }
}
#[derive(Default, Serialize)]
struct Summary {
    star_decided: usize,
    irv_decided: usize,
    both: usize,
    different: usize,
    top_stars: Matches,
    score_cw: Matches,
    rank_cw: Matches,
    score_schulze: Matches,
    rank_schulze: Matches,
    schulze_no_cw: Matches,
    pair_star: usize,
    pair_irv: usize,
    first_column: usize,
}
fn unique(p: &Matrix, cw: Option<usize>) -> Option<usize> {
    let winners = schulze(p);
    assert!(!winners.is_empty());
    if let Some(w) = cw {
        assert_eq!(winners, [w]);
    }
    (winners.len() == 1).then_some(winners[0])
}
impl Summary {
    fn add(&mut self, profile: &Profile, result: &Count) {
        let (s, i) = (result.decisions[0].winner, result.decisions[1].winner);
        self.star_decided += usize::from(s.is_some());
        self.irv_decided += usize::from(i.is_some());
        self.first_column += usize::from(i == Some(0));
        let (Some(s), Some(i)) = (s, i) else { return };
        self.both += 1;
        let scores = score_pairs(profile, result);
        let cw = condorcet(&scores);
        let sch = unique(&scores, cw);
        let ranked = if scores.as_ref() == &result.pairs {
            assert_eq!(cw, result.condorcet);
            sch
        } else {
            unique(&result.pairs, result.condorcet)
        };
        let points = &result.stars;
        let top = points.iter().max().unwrap();
        let mut leaders = points.iter().enumerate().filter(|(_, v)| *v == top);
        let leader = leaders.next().unwrap().0;
        self.top_stars
            .record(s, i, leaders.next().is_none().then_some(leader));
        self.score_cw.record(s, i, cw);
        self.rank_cw.record(s, i, result.condorcet);
        self.score_schulze.record(s, i, sch);
        self.rank_schulze.record(s, i, ranked);
        if cw.is_none() {
            self.schulze_no_cw.record(s, i, sch);
        }
        if s != i {
            self.different += 1;
            self.pair_star += usize::from(scores[s][i] > scores[i][s]);
            self.pair_irv += usize::from(scores[s][i] < scores[i][s]);
        }
    }
}
#[derive(Default, Serialize)]
struct Sensitivity {
    both: usize,
    changed: usize,
    left_only: usize,
    seeded_only: usize,
}
const TRIALS: usize = 10000;
const SEED: u64 = 42;
fn run(candidates: usize, voters: usize) -> serde_json::Value {
    let mut models = vec![Model::LeftToRight, Model::SeededStars, Model::Spatial];
    if candidates <= 6 {
        models.push(Model::StrictStars);
    }
    let plans: Vec<_> = models
        .iter()
        .map(|&model| Plan {
            model,
            candidates,
            voters,
            trials: TRIALS,
            seed: SEED,
            pair: [0, 1],
            ..Default::default()
        })
        .collect();
    let mut stats: Vec<_> = models.iter().map(|_| Summary::default()).collect();
    let mut sensitivity = Sensitivity::default();
    for trial in 1..=TRIALS {
        let mut left = None;
        for (plan, summary) in plans.iter().zip(&mut stats) {
            let profile = sample(plan, trial).unwrap();
            let result = count(&profile, plan.cutoff).unwrap();
            summary.add(&profile, &result);
            match plan.model {
                Model::LeftToRight => left = Some((profile, result)),
                Model::SeededStars => {
                    let (orig, r) = left.take().unwrap();
                    assert_eq!(profile.rows, orig.rows);
                    assert_eq!(result.decisions[0].winner, r.decisions[0].winner);
                    match (r.decisions[1].winner, result.decisions[1].winner) {
                        (Some(a), Some(b)) => {
                            sensitivity.both += 1;
                            sensitivity.changed += usize::from(a != b);
                        }
                        (Some(_), None) => sensitivity.left_only += 1,
                        (None, Some(_)) => sensitivity.seeded_only += 1,
                        _ => (),
                    }
                }
                _ => (),
            }
        }
    }
    let results: std::collections::BTreeMap<_, _> = models
        .into_iter()
        .map(|m| {
            serde_json::to_value(m)
                .unwrap()
                .as_str()
                .unwrap()
                .to_owned()
        })
        .zip(stats)
        .collect();
    serde_json::json!({"candidates":candidates,"voters":voters,"models":results,"sensitivity":sensitivity})
}
fn main() {
    let handles: Vec<_> = (3..=10)
        .map(|c| thread::spawn(move || [3, 5, 7, 9, 11, 17, 101].map(|v| run(c, v))))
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
    fn paths_and_cycles() {
        let p = vec![vec![0, 5, 7], vec![6, 0, 4], vec![4, 7, 0]];
        assert_eq!(condorcet(&p), None);
        assert_eq!(schulze(&p), [0]);
        assert_eq!(
            schulze(&vec![vec![0, 3, 2], vec![2, 0, 3], vec![3, 2, 0]]),
            [0, 1, 2]
        );
        assert_eq!(
            schulze(&vec![vec![0, 1, 1], vec![1, 0, 2], vec![0, 0, 0]]),
            [0, 1]
        );
    }
}
