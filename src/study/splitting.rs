//! Paired candidate-entry experiment. Only B's appeal within a group of 60 varies.
use super::{Stream, remove};
use crate::{Kind, METHODS, Profile, count};
use serde::Serialize;

const GROUP: usize = 60;
const TRIALS: usize = 10_000;
const SEED: u64 = 42;

#[derive(Debug, Serialize)]
pub struct Split {
    pub b: usize,
    pub winners: [Option<usize>; 5],
    pub stars: Vec<usize>,
    pub approvals: Vec<usize>,
}

#[derive(Debug, Serialize, Default, Clone, Copy)]
pub struct Outcomes {
    pub original: usize,
    pub newcomer: usize,
    pub spoiler: usize,
    pub unresolved: usize,
}

#[derive(Debug, Serialize)]
pub struct Simulation {
    pub percent: usize,
    pub histogram: Vec<usize>,
    pub outcomes: [Outcomes; 5],
}

#[derive(Debug, Serialize)]
pub struct Experiment {
    pub methods: [&'static str; 5],
    pub seed: u64,
    pub trials: usize,
    pub splits: Vec<Split>,
    pub simulations: Vec<Simulation>,
}

/// k of the 60 A-over-C voters rank B first when B enters.
/// Removing B leaves every score for A and C fixed within the comparison.
fn paired(k: usize) -> Result<Split, String> {
    let profile = Profile {
        candidates: 3,
        kind: Kind::Scores,
        rows: std::iter::repeat_n(vec![5, 2, 0], GROUP - k)
            .chain(std::iter::repeat_n(vec![4, 5, 0], k))
            .chain(std::iter::repeat_n(vec![1, 0, 5], 40))
            .collect(),
        rankings: None,
    };
    let baseline = count(&remove(&profile, 1), 3)?;
    if baseline.decisions.iter().any(|d| d.winner != Some(0)) {
        return Err(format!("Expected A to beat C at split {k}"));
    }
    let result = count(&profile, 3)?;
    Ok(Split {
        b: k,
        winners: result.decisions.map(|d| d.winner),
        stars: result.stars,
        approvals: result.approvals,
    })
}

/// Tabulate all possible splits once, then sample voter choices, not uniform splits.
/// Reuse the same 60 draws across rates in each trial to isolate the change in p.
pub fn run() -> Result<Experiment, String> {
    let splits = (0..=GROUP).map(paired).collect::<Result<Vec<_>, _>>()?;
    let mut simulations: Vec<_> = [10, 25, 40, 50, 60, 75, 90]
        .into_iter()
        .map(|percent| Simulation {
            percent,
            histogram: vec![0; GROUP + 1],
            outcomes: [Outcomes::default(); 5],
        })
        .collect();
    let mut rng = Stream(SEED);
    for _ in 0..TRIALS {
        let draws: [usize; GROUP] = std::array::from_fn(|_| rng.below(100));
        for sim in &mut simulations {
            let k = draws.iter().filter(|&&x| x < sim.percent).count();
            sim.histogram[k] += 1;
            for (result, winner) in sim.outcomes.iter_mut().zip(splits[k].winners) {
                match winner {
                    Some(0) => result.original += 1,
                    Some(1) => result.newcomer += 1,
                    Some(2) => result.spoiler += 1,
                    None => result.unresolved += 1,
                    _ => unreachable!(),
                }
            }
        }
    }
    Ok(Experiment {
        methods: METHODS,
        seed: SEED,
        trials: TRIALS,
        splits,
        simulations,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn screenshot_and_boundary_ties() {
        let sample = paired(25).unwrap();
        assert_eq!(sample.stars, [315, 195, 200]);
        assert_eq!(sample.approvals, [60, 25, 40]);
        assert_eq!(
            sample.winners,
            [Some(0), Some(0), Some(0), Some(0), Some(2)]
        );
        for (k, winner) in [
            (19, Some(0)),
            (20, None),
            (21, Some(2)),
            (39, Some(2)),
            (40, None),
            (41, Some(1)),
        ] {
            assert_eq!(paired(k).unwrap().winners[4], winner);
        }
        assert_eq!(paired(30).unwrap().winners[1], None);
    }
}
