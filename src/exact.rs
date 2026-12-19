//! Exact probabilities under independent uniform complete rankings of three names.
use crate::{Count, Kind, Profile, count, runoff};
use serde::Serialize;

const ORDERS: [[usize; 3]; 6] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
];

#[derive(Debug, Serialize, Default)]
pub struct Totals {
    pub patterns: u64,
    pub ordered: u64,
    pub irv_decided: u64,
    pub both_decided: u64,
    pub different: u64,
    pub both_plain: u64,
    pub different_plain: u64,
    pub upward: u64,
    pub downward: u64,
    pub overlap: u64,
    pub disagreements: Vec<Profile>,
    pub raises: Vec<(Profile, Profile)>,
    pub drops: Vec<(Profile, Profile)>,
}

/// A raise can only hurt winner W by eliminating the other finalist R
/// instead of the original last-place candidate E. Move the fewest R-first
/// ballots needed, preferring R>W>E so that E's vote against W stays intact.
/// For a drop, only R can benefit, by moving enough R>E>W ballots to E>R>W
/// to put W last. Each transfer costs R one vote against E. The smallest
/// sufficient shift therefore gives the target its best chance of qualifying.
pub(crate) fn paradoxes(p: &Profile, result: &Count) -> (Option<Profile>, Option<Profile>) {
    if p.kind != Kind::Rankings || p.candidates != 3 || result.rounds.len() != 2 {
        return (None, None);
    }
    let Some(w) = result.decisions[1].winner else {
        return (None, None);
    };
    let e = result.rounds[1].iter().position(Option::is_none).unwrap();
    let r = 3 - w - e;
    let tallies = &result.first;
    let mut raise = p.clone();
    let mut need = tallies[r] - tallies[e] + 1;
    for second in [w, e] {
        for row in &mut raise.rows {
            if need > 0 && row[0] == r && row[1] == second {
                row.copy_from_slice(&[w, r, e]);
                need -= 1;
            }
        }
    }
    let up = (need == 0 && runoff(&raise.rows, 3).0.winner == Some(e)).then_some(raise);
    let mut drop = p.clone();
    need = tallies[w] - tallies[e] + 1;
    for row in &mut drop.rows {
        if need > 0 && row[0] == r && row[1] == e {
            row.swap(0, 1);
            need -= 1;
        }
    }
    let down = (need == 0 && runoff(&drop.rows, 3).0.winner == Some(r)).then_some(drop);
    (up, down)
}

fn visit(
    groups: &mut [usize; 6],
    i: usize,
    remaining: usize,
    visit_one: &mut impl FnMut(&[usize; 6]),
) {
    if i == 5 {
        groups[i] = remaining;
        visit_one(groups);
        return;
    }
    for k in 0..=remaining {
        groups[i] = k;
        visit(groups, i + 1, remaining - k, visit_one);
    }
}

/// Enumerate all group patterns. The integer weight counts every ordered list.
pub fn enumerate(voters: usize, examples: usize) -> Result<Totals, String> {
    if !(1..=24).contains(&voters) || examples > 100 {
        return Err("expected 1–24 voters and 0–100 examples".into());
    }
    let mut t = Totals::default();
    let facts: Vec<u128> = (0..=voters).map(|n| (1..=n as u128).product()).collect();
    let mut saved = std::collections::BTreeSet::new();
    visit(&mut [0; 6], 0, voters, &mut |groups| {
        let weight = (facts[voters] / groups.iter().map(|&k| facts[k]).product::<u128>()) as u64;
        t.ordered += weight;
        t.patterns += 1;
        let p = Profile {
            candidates: 3,
            kind: Kind::Rankings,
            rows: ORDERS
                .iter()
                .zip(groups)
                .flat_map(|(order, &n)| std::iter::repeat_n(order.to_vec(), n))
                .collect(),
            rankings: None,
        };
        let c = count(&p, 3).expect("valid generated strict profile");
        let Some(w) = c.decisions[1].winner else {
            return;
        };
        t.irv_decided += weight;
        let (up, down) = paradoxes(&p, &c);
        if up.is_some() && down.is_some() {
            t.overlap += weight;
        }
        if let Some(q) = up {
            t.upward += weight;
            if t.raises.len() < examples {
                t.raises.push((p.clone(), q));
            }
        }
        if let Some(q) = down {
            t.downward += weight;
            if t.drops.len() < examples {
                t.drops.push((p.clone(), q));
            }
        }
        if let Some(rr) = c.decisions[2].winner {
            t.both_decided += weight;
            let plain = c.decisions[2].tiebreaks.is_empty();
            if plain {
                t.both_plain += weight;
            }
            if rr != w {
                t.different += weight;
                if plain {
                    t.different_plain += weight;
                    let mut pattern = *groups;
                    pattern.sort();
                    if t.disagreements.len() < examples && saved.insert(pattern) {
                        t.disagreements.push(p);
                    }
                }
            }
        }
    });
    assert_eq!(t.ordered, 6u64.pow(voters as u32));
    Ok(t)
}
