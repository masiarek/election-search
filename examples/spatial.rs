//! Why do methods miss the Condorcet winner when voters sit on a line? See SPATIAL.md.
//! Uses the same trials as `simulate --model spatial --voters 101 --trials 100000`, so
//! each `missed` total equals the client's condorcet-miss count for that method.
use election_search::{
    count,
    study::{Model, Plan, sample},
};
use serde::Serialize;

#[derive(Default, Serialize)]
struct Star {
    decided: usize,
    missed: usize,
    /// The Condorcet winner was not among the two finalists.
    not_finalist: usize,
    /// The Condorcet winner reached the runoff and lost it.
    lost_runoff: usize,
    /// Of those, lost because the runoff was tied and a tiebreak chose the other finalist.
    lost_on_tiebreak: usize,
    /// Ballots giving both finalists equal stars, added over runoffs the Condorcet winner lost.
    equal_in_lost: u64,
    /// The same total over every decided runoff.
    equal_in_all: u64,
    runoffs: usize,
}

#[derive(Default, Serialize)]
struct Irv {
    decided: usize,
    missed: usize,
    /// The Condorcet winner had the fewest first choices and went out in round 1.
    out_first_round: usize,
    /// The Condorcet winner went out when exactly three candidates were left.
    out_three_left: usize,
}

#[derive(Serialize)]
struct Size {
    candidates: usize,
    star: Star,
    irv: Irv,
}

fn main() {
    let mut sizes = Vec::new();
    for candidates in [3, 4, 5, 6, 8, 10] {
        let plan = Plan {
            model: Model::Spatial,
            candidates,
            voters: 101,
            trials: 100_000,
            ..Default::default()
        };
        let (mut star, mut irv) = (Star::default(), Irv::default());
        for trial in 1..=plan.trials {
            let c = count(&sample(&plan, trial).unwrap(), plan.cutoff).unwrap();
            let w = c.condorcet.expect("odd voters on a line");
            if let Some(winner) = c.decisions[0].winner {
                star.decided += 1;
                let [x, y, equal] = c.runoff.unwrap();
                star.runoffs += 1;
                star.equal_in_all += equal;
                if winner != w {
                    star.missed += 1;
                    if c.finalists.unwrap().contains(&w) {
                        star.lost_runoff += 1;
                        star.lost_on_tiebreak += usize::from(x == y);
                        star.equal_in_lost += equal;
                    } else {
                        star.not_finalist += 1;
                    }
                }
            }
            if let Some(winner) = c.decisions[1].winner {
                irv.decided += 1;
                if winner != w {
                    irv.missed += 1;
                    // A Condorcet winner never loses the final pair, so it went out earlier.
                    let last = c.rounds.iter().rfind(|r| r[w].is_some()).unwrap();
                    irv.out_first_round += usize::from(c.rounds[1][w].is_none());
                    irv.out_three_left += usize::from(last.iter().flatten().count() == 3);
                }
            }
        }
        sizes.push(Size {
            candidates,
            star,
            irv,
        });
    }
    println!("{}", serde_json::to_string_pretty(&sizes).unwrap());
}
