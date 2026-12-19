//! Supply the 30,000 seeded study profiles to the independent Python cross-check.
use election_search::{
    count,
    study::{Plan, sample},
};
fn main() {
    for candidates in 3..=5 {
        let plan = Plan {
            candidates,
            seed: 42 + 10000 * (candidates as u64 - 3),
            ..Default::default()
        };
        for id in 1..=plan.trials {
            let p = sample(&plan, id).unwrap();
            let r = count(&p, plan.cutoff).unwrap();
            let winners = r
                .decisions
                .each_ref()
                .map(|d| d.winner.map(|i| (b'A' + i as u8) as char));
            let ties = r.decisions.each_ref().map(|d| !d.tiebreaks.is_empty());
            println!(
                "{}",
                serde_json::to_string(&(plan.seed, id, p.rows, winners, ties)).unwrap()
            );
        }
    }
}
