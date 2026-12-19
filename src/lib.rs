//! Research tools for synthetic single-winner contests. Candidate IDs start at zero.
//! See README.md for examples, the ballot models and limitations.
use serde::{Deserialize, Serialize};
use star_tabulation::{Ballot, Contest, Round, Rung, StarError, TieFloor};
pub mod exact;
pub mod study;

pub const METHODS: [&str; 5] = ["STAR", "RCV-IRV", "Ranked Robin", "Approval", "Plurality"];

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum Kind {
    Scores,
    Rankings,
    Approvals,
    Choices,
}

/// Rows are aligned to candidate IDs, except rankings (best ID first) and choices (one ID).
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct Profile {
    pub candidates: usize,
    pub kind: Kind,
    pub rows: Vec<Vec<usize>>,
    /// Score rows only: each voter's own strict ranking, best ID first, one per row.
    /// RCV-IRV, Ranked Robin, Plurality and the Condorcet and majority checks use it.
    /// It may order equal scores but never contradict them. Spatial voters fill it in.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rankings: Option<Vec<Vec<usize>>>,
}

/// Every ID from 0 to n − 1 exactly once.
fn complete(order: &[usize], n: usize) -> bool {
    let mut seen = 0u32;
    order.len() == n
        && order.iter().all(|&c| {
            let fresh = c < n && seen & (1 << c) == 0;
            seen |= 1 << c.min(31);
            fresh
        })
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
pub struct Decision {
    pub winner: Option<usize>,
    pub reason: Option<String>,
    pub tiebreaks: Vec<String>,
}

impl Decision {
    pub fn available(&self) -> bool {
        self.winner.is_some() || !self.tiebreaks.is_empty()
    }
    fn missing(reason: &str) -> Self {
        Self {
            reason: Some(reason.into()),
            ..Self::default()
        }
    }
    fn from_leaders(ids: &[usize], mut steps: Vec<String>) -> Self {
        if let [id] = ids {
            Self {
                winner: Some(*id),
                tiebreaks: steps,
                reason: None,
            }
        } else {
            steps.push("lot needed".into());
            Self {
                winner: None,
                reason: Some(format!("tied {ids:?}")),
                tiebreaks: steps,
            }
        }
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
pub struct Count {
    /// In METHODS order. An unsupported count has a reason and no tiebreaks.
    pub decisions: [Decision; 5],
    pub first: Vec<usize>,
    pub approvals: Vec<usize>,
    pub stars: Vec<usize>,
    pub fives: Vec<usize>,
    pub finalists: Option<[usize; 2]>,
    pub runoff: Option<[u64; 3]>,
    pub pairs: Vec<Vec<usize>>,
    /// Eliminated entries are None. A tied last place stops the count.
    pub rounds: Vec<Vec<Option<usize>>>,
    /// Doubled win points, then any tied-group and full-field signed margins.
    pub robin: Vec<Vec<Option<i64>>>,
    pub condorcet: Option<usize>,
    pub majority: Option<usize>,
}

fn leaders(values: &[usize]) -> Vec<usize> {
    let high = values.iter().max();
    (0..values.len())
        .filter(|&i| Some(&values[i]) == high)
        .collect()
}

pub(crate) fn runoff(rows: &[Vec<usize>], n: usize) -> (Decision, Vec<Vec<Option<usize>>>) {
    let mut active = vec![true; n];
    let mut rounds = Vec::new();
    loop {
        let mut top: Vec<_> = active.iter().map(|&a| a.then_some(0)).collect();
        for row in rows {
            let id = *row.iter().find(|&&c| active[c]).unwrap();
            *top[id].as_mut().unwrap() += 1;
        }
        let winner = top
            .iter()
            .position(|v| v.is_some_and(|k| k > rows.len() / 2));
        let low = top.iter().flatten().min().copied();
        let last: Vec<_> = (0..n).filter(|&c| top[c] == low).collect();
        rounds.push(top);
        if let Some(c) = winner {
            return (Decision::from_leaders(&[c], vec![]), rounds);
        }
        if last.len() > 1 {
            return (
                Decision::from_leaders(&last, vec!["tied last".into()]),
                rounds,
            );
        }
        active[last[0]] = false;
    }
}

fn robin(result: &mut Count) {
    let p = &result.pairs;
    let n = p.len();
    let mut wins = vec![0; n];
    for (i, row) in p.iter().enumerate() {
        for (j, &votes) in row.iter().enumerate() {
            if i != j {
                wins[i] += match votes.cmp(&p[j][i]) {
                    std::cmp::Ordering::Greater => 2,
                    std::cmp::Ordering::Equal => 1,
                    _ => 0,
                };
            }
        }
    }
    result.condorcet = wins.iter().position(|&s| s == 2 * (n - 1));
    result
        .robin
        .push(wins.iter().map(|&s| Some(s as i64)).collect());
    let mut tied = leaders(&wins);
    let mut steps = vec![];
    for (label, field) in [
        ("tied-group margins", tied.clone()),
        ("full-field margins", (0..n).collect()),
    ] {
        if tied.len() < 2 {
            break;
        }
        let mut values = vec![None; n];
        for &i in &tied {
            values[i] = Some(
                field
                    .iter()
                    .map(|&j| p[i][j] as i64 - p[j][i] as i64)
                    .sum::<i64>(),
            );
        }
        let high = values.iter().max().copied().unwrap();
        tied.retain(|&i| values[i] == high);
        result.robin.push(values);
        steps.push(label.into());
    }
    result.decisions[2] = Decision::from_leaders(&tied, steps);
}

/// Preserve a partial tie trace by replaying with a sentinel priority order.
/// Stop the instant it would be needed. No decision made by that order is used.
fn star(profile: &Profile, out: &mut Count) -> Result<(), String> {
    let n = profile.candidates;
    let ballots = profile
        .rows
        .iter()
        .map(|r| Ballot::new(r.iter().map(|&s| s as u32).collect()))
        .collect();
    let contest = Contest::new(n, ballots).with_floor(TieFloor::Irresolute);
    let r = match star_tabulation::tabulate(&contest) {
        Ok(result) => result,
        Err(StarError::UnresolvedTie { .. }) => {
            let replay = contest.with_floor(TieFloor::LotOrder((0..n).collect()));
            let trace = star_tabulation::tabulate(&replay).map_err(|e| e.to_string())?;
            if !trace.lot_decided() {
                return Err("inconsistent tie trace".into());
            }
            trace
        }
        Err(e) => return Err(e.to_string()),
    };
    out.stars = r.total_scores.iter().map(|&x| x as usize).collect();
    out.fives = r.five_star_counts.iter().map(|&x| x as usize).collect();
    out.pairs = r
        .preferences
        .into_iter()
        .map(|row| row.into_iter().map(|x| x as usize).collect())
        .collect();
    let mut d = Decision::default();
    for t in r.tiebreaks {
        if t.rung == Rung::Lot {
            d.tiebreaks.push(format!("{} · lot needed", t.round));
            d.reason = Some(format!("tied {:?}", t.tied));
            if t.round == Round::Scoring {
                out.decisions[0] = d;
                return Ok(());
            }
            break;
        }
        let effect = if t.still_tied.is_empty() {
            "decided"
        } else if t.still_tied.len() < t.tied.len() {
            "narrowed"
        } else {
            "tied"
        };
        d.tiebreaks.push(format!(
            "{} · {} · {} · {:?} = {:?}",
            t.round, t.rung, effect, t.tied, t.values
        ));
    }
    if d.reason.is_none() {
        d.winner = Some(r.winner);
    }
    out.decisions[0] = d;
    out.finalists = r.finalists;
    out.runoff = r.runoff.map(|x| [x.votes[0], x.votes[1], x.equal_support]);
    Ok(())
}

/// Count all compatible methods. Never fill in missing scores or break equal scores by name.
/// A score profile with `rankings` gives STAR and Approval the stars and the rest the rankings.
pub fn count(profile: &Profile, cutoff: usize) -> Result<Count, String> {
    let n = profile.candidates;
    if !(2..=26).contains(&n) || !(1..=1_000_000).contains(&profile.rows.len()) || cutoff > 5 {
        return Err(
            "expected 2–26 candidates, 1–1,000,000 rows and an Approval cutoff of 0–5".into(),
        );
    }
    let given = profile.rankings.as_deref();
    if given.is_some_and(|r| profile.kind != Kind::Scores || r.len() != profile.rows.len()) {
        return Err("rankings need score rows, one ranking per row".into());
    }
    let mut out = Count {
        decisions: std::array::from_fn(|_| Decision::missing("incompatible ballots")),
        ..Count::default()
    };
    let mut ranks = Vec::new();
    let mut first = vec![0; n];
    let mut approvals = vec![0; n];
    let mut strict = true;
    let mut clear_top = true;
    for (i, row) in profile.rows.iter().enumerate() {
        let invalid = || format!("invalid {:?} ballot in row {}", profile.kind, i + 1);
        if row.len() != if profile.kind == Kind::Choices { 1 } else { n } {
            return Err(invalid());
        }
        match profile.kind {
            Kind::Choices => {
                if row[0] >= n {
                    return Err(invalid());
                }
                first[row[0]] += 1;
            }
            Kind::Approvals => {
                for (s, &value) in approvals.iter_mut().zip(row) {
                    if value > 1 {
                        return Err(invalid());
                    }
                    *s += value;
                }
            }
            Kind::Scores => {
                let mut seen = [false; 6];
                for (c, &s) in row.iter().enumerate() {
                    if s > 5 {
                        return Err(invalid());
                    }
                    if seen[s] {
                        strict = false;
                    }
                    seen[s] = true;
                    approvals[c] += usize::from(s >= cutoff);
                }
                if let Some(order) = given.map(|r| &r[i]) {
                    if !complete(order, n) || order.windows(2).any(|w| row[w[0]] < row[w[1]]) {
                        return Err(format!(
                            "ranking in row {} must list every ID once and agree with its stars",
                            i + 1
                        ));
                    }
                    first[order[0]] += 1;
                    continue;
                }
                let top = leaders(row);
                if top.len() == 1 {
                    first[top[0]] += 1;
                } else {
                    clear_top = false;
                }
                if strict {
                    let mut order: Vec<_> = (0..n).collect();
                    order.sort_by_key(|&c| std::cmp::Reverse(row[c]));
                    ranks.push(order);
                }
            }
            Kind::Rankings => {
                if !complete(row, n) {
                    return Err(invalid());
                }
                first[row[0]] += 1;
            }
        }
    }
    if profile.kind == Kind::Scores {
        star(profile, &mut out)?;
    }
    if matches!(profile.kind, Kind::Scores | Kind::Approvals) {
        out.decisions[3] = Decision::from_leaders(&leaders(&approvals), vec![]);
        out.approvals = approvals;
    }
    if profile.kind != Kind::Approvals {
        out.majority = first.iter().position(|&k| k > profile.rows.len() / 2);
        if clear_top {
            out.decisions[4] = Decision::from_leaders(&leaders(&first), vec![]);
        } else {
            out.decisions[4] = Decision::missing("equal top scores");
        }
        out.first = first;
    }
    // Voters' own rankings replace the score-based head-to-head table from STAR.
    let own = if profile.kind == Kind::Rankings {
        Some(&profile.rows[..])
    } else {
        given
    };
    if let Some(orders) = own {
        out.pairs = vec![vec![0; n]; n];
        for row in orders {
            for (i, &a) in row.iter().enumerate() {
                for &b in &row[i + 1..] {
                    out.pairs[a][b] += 1;
                }
            }
        }
    }
    if !out.pairs.is_empty() {
        robin(&mut out);
        if let Some(orders) = own.or(strict.then_some(&ranks[..])) {
            (out.decisions[1], out.rounds) = runoff(orders, n);
        } else {
            out.decisions[1] = Decision::missing("equal scores prevent a strict ranking");
        }
    }
    Ok(out)
}
