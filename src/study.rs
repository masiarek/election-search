//! Reproducible synthetic comparisons. Each trial gets a separate deterministic stream.
use super::{Count, Kind, METHODS, Profile, count, exact};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use std::ops::RangeInclusive;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum Model {
    /// Uniform complete rankings, up to 26 candidates.
    Rankings,
    /// Distinct 0–5 star scores on each ballot, up to 6 candidates.
    StrictStars,
    /// Independent 0–5 star scores; equal scores allowed.
    Stars,
    /// Keep the same scores as stars. Order tied candidates by ballot column.
    LeftToRight,
    /// The same draws as stars, with a seeded order inside each voter's tied groups.
    SeededStars,
    /// Voters and candidates on a line. 0–5 stars and a ranking by distance, up to 26 candidates.
    Spatial,
    /// Voters in groups on a two-issue map. 0–5 stars and a ranking by distance, up to 26 candidates.
    Clustered,
    /// The same map with every voter in one group: a single bell-shaped cloud.
    Map,
}
impl Model {
    fn completes_ties(self) -> bool {
        matches!(self, Self::LeftToRight | Self::SeededStars)
    }
}
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, clap::ValueEnum)]
#[serde(rename_all = "kebab-case")]
pub enum Event {
    /// --method and --against elect different winners.
    Different,
    /// STAR, RCV-IRV and Ranked Robin each elect a different winner.
    ThreeWinners,
    /// STAR's runoff overturns the unique star leader.
    Reversal,
    /// --method needs a tiebreak.
    Tie,
    /// --method misses a first-choice majority.
    MajorityMiss,
    /// --method misses the Condorcet winner.
    CondorcetMiss,
    /// Removing one losing candidate changes the --method winner.
    Removal,
    /// Ranking the RCV-IRV winner higher makes them lose (3 candidates, rankings).
    Upward,
    /// Ranking an RCV-IRV loser lower makes them win (3 candidates, rankings).
    Downward,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Plan {
    pub model: Model,
    pub candidates: usize,
    pub voters: usize,
    pub cutoff: usize,
    pub trials: usize,
    pub seed: u64,
    pub pair: [usize; 2],
    pub event: Event,
    pub examples: usize,
    pub no_tiebreaks: bool,
}
impl Default for Plan {
    fn default() -> Self {
        Self {
            model: Model::StrictStars,
            candidates: 3,
            voters: 17,
            cutoff: 3,
            trials: 10000,
            seed: 42,
            pair: [1, 2],
            event: Event::Different,
            examples: 3,
            no_tiebreaks: false,
        }
    }
}
#[derive(Debug, Serialize, Default, Deserialize)]
pub struct Rate {
    pub hits: usize,
    pub eligible: usize,
    pub percent: Option<f64>,
    pub wilson95: Option<[f64; 2]>,
}
impl Rate {
    fn add(&mut self, yes: bool) {
        self.eligible += 1;
        self.hits += usize::from(yes);
    }
    fn summarize(&mut self) {
        if self.eligible == 0 {
            return;
        }
        let n = self.eligible as f64;
        let p = self.hits as f64 / n;
        let z = 1.959963984540054;
        let center = (p + z * z / (2. * n)) / (1. + z * z / n);
        let half = z * (p * (1. - p) / n + z * z / (4. * n * n)).sqrt() / (1. + z * z / n);
        self.percent = Some(p * 100.);
        self.wilson95 = Some([
            100. * (center - half).max(0.),
            100. * (center + half).min(1.),
        ]);
    }
}
#[derive(Debug, Serialize, Default, Deserialize)]
pub struct Pair {
    pub decided: Rate,
    pub plain: Rate,
    pub left_only: usize,
    pub right_only: usize,
    pub neither: usize,
}
#[derive(Debug, Serialize, Deserialize, PartialEq, Eq)]
pub struct Example {
    pub trial: usize,
    pub profile: Profile,
    pub result: Count,
    pub change: Option<Profile>,
    pub removed: Option<usize>,
}
#[derive(Debug, Serialize, Deserialize)]
pub struct Report {
    pub generator: String,
    pub plan: Plan,
    pub methods: [String; 5],
    pub selected: Rate,
    pub reasons: BTreeMap<String, usize>,
    pub comparisons: BTreeMap<String, Pair>,
    pub tie_steps: BTreeMap<String, usize>,
    pub examples: Vec<Example>,
}

// SplitMix64 with rejection sampling. Never use this for real tie decisions.
struct Stream(u64);
impl Stream {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e3779b97f4a7c15);
        let mut x = self.0;
        x = (x ^ (x >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        x = (x ^ (x >> 27)).wrapping_mul(0x94d049bb133111eb);
        x ^ (x >> 31)
    }
    fn below(&mut self, n: usize) -> usize {
        let k = n as u64;
        loop {
            let x = self.next();
            if x >= k.wrapping_neg() % k {
                return (x % k) as usize;
            }
        }
    }
}
/// One-dimensional spatial voters, in exact whole-number arithmetic so every platform,
/// WebAssembly included, draws the same ballots. Positions are counted in steps of 2⁻³⁴.
///
/// 1. Candidates first, in ID order: uniform on [−1, 1), at 4k + 1 steps for a whole k.
///    A position already taken is drawn again.
/// 2. Then each voter: the sum of twelve uniform draws from [0, 1), minus 6. This bell
///    curve has mean 0 and standard deviation 1 (approximately normal, within ±6).
///    Voters sit at multiples of 4 steps, so no voter is ever exactly halfway between two
///    candidates, and distances never tie.
/// 3. Rank candidates by distance, nearest first. Stars fall in a straight line with
///    distance: 5 for the nearest, 0 for the farthest, 5 × (far − d) / (far − near)
///    otherwise, rounded to the nearest whole star with halves rounded up.
fn spatial(rng: &mut Stream, n: usize, voters: usize) -> Profile {
    const ONE: i64 = 1 << 32;
    let mut seats: Vec<i64> = Vec::with_capacity(n);
    while seats.len() < n {
        let c = 4 * ((rng.next() >> 31) as i64 - ONE) + 1;
        if !seats.contains(&c) {
            seats.push(c);
        }
    }
    let mut rows = Vec::with_capacity(voters);
    let mut rankings = Vec::with_capacity(voters);
    for _ in 0..voters {
        let sum: i64 = (0..12).map(|_| (rng.next() >> 32) as i64).sum();
        let at = 4 * (sum - 6 * ONE);
        let d: Vec<u64> = seats.iter().map(|&c| at.abs_diff(c)).collect();
        let (near, far) = (*d.iter().min().unwrap(), *d.iter().max().unwrap());
        let span = far - near;
        rows.push(
            d.iter()
                .map(|&x| ((10 * (far - x) + span) / (2 * span)) as usize)
                .collect(),
        );
        let mut order: Vec<_> = (0..n).collect();
        order.sort_by_key(|&c| d[c]);
        rankings.push(order);
    }
    Profile {
        candidates: n,
        kind: Kind::Scores,
        rows,
        rankings: Some(rankings),
    }
}

/// A standard normal draw, approximately: twelve uniform draws from [0, 1), minus 6,
/// counted in steps of 2⁻³².
fn bell(rng: &mut Stream) -> i64 {
    (0..12).map(|_| (rng.next() >> 32) as i64).sum::<i64>() - 6 * (1 << 32)
}

/// Voters on a two-issue map, in exact whole-number arithmetic like [`spatial`].
/// With `grouped` false (the `map` model) every voter is in one group and step 1 draws
/// only that group's centres.
///
/// 1. Voters first, in order. On each issue, voter i (counting from 0) draws a whole
///    number r from 0 to i. If r < i they join the group voter r belongs to on that issue.
///    If r = i they start a new group, whose centre is a bell-curve draw (mean 0, standard
///    deviation 1). A voter's groups on the two issues are chosen separately.
/// 2. Each voter then stands at their group's centre plus their own bell-curve offset of
///    half that size, on each issue.
/// 3. Then candidates, in ID order. On each issue a candidate joins the group of a voter
///    drawn uniformly and stands at its centre plus an offset drawn the same way.
/// 4. Issue 2 counts half as much as issue 1: its positions are halved before distances
///    are measured.
/// 5. Voters rank candidates by straight-line distance, nearest first. An exact tie keeps
///    ID order. Stars fall in a straight line with distance, as in [`spatial`].
fn clustered(rng: &mut Stream, n: usize, voters: usize, grouped: bool) -> Profile {
    // Positions in steps of 2⁻³⁴: issue 1 is 4 × (centre + offset ÷ 2), issue 2 half that.
    let mut centres: [Vec<i64>; 2] = [Vec::new(), Vec::new()];
    let mut groups: [Vec<usize>; 2] = [Vec::with_capacity(voters), Vec::with_capacity(voters)];
    let place = |rng: &mut Stream, centre: i64, issue: usize| {
        let at = 4 * centre + 2 * bell(rng);
        if issue == 0 { at } else { at / 2 }
    };
    let mut people = Vec::with_capacity(voters);
    for i in 0..voters {
        let mut at = [0i64; 2];
        for issue in 0..2 {
            // Whose group this voter joins, or None for a new group.
            let joins = if grouped {
                Some(rng.below(i + 1)).filter(|&r| r < i)
            } else {
                (i > 0).then_some(0)
            };
            let g = if let Some(r) = joins {
                groups[issue][r]
            } else {
                centres[issue].push(bell(rng));
                centres[issue].len() - 1
            };
            groups[issue].push(g);
            at[issue] = place(rng, centres[issue][g], issue);
        }
        people.push(at);
    }
    let seats: Vec<[i64; 2]> = (0..n)
        .map(|_| {
            let mut at = [0i64; 2];
            for issue in 0..2 {
                let g = groups[issue][rng.below(voters)];
                at[issue] = place(rng, centres[issue][g], issue);
            }
            at
        })
        .collect();
    let mut rows = Vec::with_capacity(voters);
    let mut rankings = Vec::with_capacity(voters);
    for at in &people {
        let squared: Vec<u128> = seats
            .iter()
            .map(|c| {
                let (x, y) = (at[0].abs_diff(c[0]) as u128, at[1].abs_diff(c[1]) as u128);
                x * x + y * y
            })
            .collect();
        let d: Vec<u64> = squared.iter().map(|&s| s.isqrt() as u64).collect();
        let (near, far) = (*d.iter().min().unwrap(), *d.iter().max().unwrap());
        let span = far - near;
        rows.push(
            d.iter()
                .map(|&x| {
                    if span == 0 {
                        0
                    } else {
                        ((10 * (far - x) + span) / (2 * span)) as usize
                    }
                })
                .collect(),
        );
        let mut order: Vec<_> = (0..n).collect();
        order.sort_by_key(|&c| squared[c]);
        rankings.push(order);
    }
    Profile {
        candidates: n,
        kind: Kind::Scores,
        rows,
        rankings: Some(rankings),
    }
}

fn generated(p: &Plan, id: usize) -> Profile {
    let mut rng = Stream(Stream(p.seed.wrapping_add(id as u64)).next());
    let n = p.candidates;
    if p.model == Model::Spatial {
        return spatial(&mut rng, n, p.voters);
    }
    if matches!(p.model, Model::Clustered | Model::Map) {
        return clustered(&mut rng, n, p.voters, p.model == Model::Clustered);
    }
    let rows: Vec<Vec<usize>> = (0..p.voters)
        .map(|_| {
            if p.model == Model::Stars || p.model.completes_ties() {
                return (0..n).map(|_| rng.below(6)).collect();
            }
            let pool = if p.model == Model::Rankings { n } else { 6 };
            let mut row: Vec<_> = (0..pool).collect();
            for i in 0..n {
                row.swap(i, i + rng.below(pool - i));
            }
            row.truncate(n);
            row
        })
        .collect();
    // Draw all scores first, so changing the completion policy never changes a
    // STAR mark. Stable sorting retains column or shuffled order within ties.
    let rankings = p.model.completes_ties().then(|| {
        rows.iter()
            .map(|row| {
                let mut order: Vec<_> = (0..n).collect();
                if p.model == Model::SeededStars {
                    for i in 0..n - 1 {
                        order.swap(i, i + rng.below(n - i));
                    }
                }
                order.sort_by_key(|&i| std::cmp::Reverse(row[i]));
                order
            })
            .collect()
    });
    Profile {
        candidates: n,
        kind: if p.model == Model::Rankings {
            Kind::Rankings
        } else {
            Kind::Scores
        },
        rows,
        rankings,
    }
}

fn remove(profile: &Profile, id: usize) -> Profile {
    let drop = |r: &mut Vec<usize>| {
        r.retain(|&c| c != id);
        for c in r {
            if *c > id {
                *c -= 1;
            }
        }
    };
    let mut p = profile.clone();
    p.candidates -= 1;
    for r in &mut p.rows {
        if p.kind == Kind::Rankings {
            drop(r);
        } else {
            r.remove(id);
        }
    }
    p.rankings.iter_mut().flatten().for_each(drop);
    p
}

struct Match {
    yes: bool,
    change: Option<Profile>,
    removed: Option<usize>,
}
fn evaluate(plan: &Plan, p: &Profile, c: &Count) -> Result<Match, &'static str> {
    let [a, b] = plan.pair;
    let d = &c.decisions[a];
    let has_tie = !d.tiebreaks.is_empty();
    let mut m = Match {
        yes: false,
        change: None,
        removed: None,
    };
    if !d.available() {
        return Err("incompatible input for first method");
    }
    if plan.event == Event::Tie {
        m.yes = has_tie;
        return Ok(m);
    }
    let winner = d.winner.ok_or("first method unresolved")?;
    if (plan.no_tiebreaks || plan.event == Event::Removal) && has_tie {
        return Err("first method used tiebreak");
    }
    m.yes = match plan.event {
        Event::Different => {
            let other = &c.decisions[b];
            if !other.available() {
                return Err("incompatible input for second method");
            }
            let w = other.winner.ok_or("second method unresolved")?;
            if plan.no_tiebreaks && !other.tiebreaks.is_empty() {
                return Err("second method used tiebreak");
            }
            w != winner
        }
        Event::ThreeWinners => {
            let [irv, robin] = [&c.decisions[1], &c.decisions[2]];
            if !irv.available() || !robin.available() {
                return Err("incompatible input for ranked methods");
            }
            let i = irv.winner.ok_or("RCV-IRV unresolved")?;
            let r = robin.winner.ok_or("Ranked Robin unresolved")?;
            if plan.no_tiebreaks && (!irv.tiebreaks.is_empty() || !robin.tiebreaks.is_empty()) {
                return Err("ranked method used tiebreak");
            }
            winner != i && winner != r && i != r
        }
        Event::Reversal => {
            let scores = super::leaders(&c.stars);
            if scores.len() != 1 {
                return Err("tied star lead");
            }
            let [x, y, _] = c.runoff.unwrap();
            if x == y {
                return Err("tied runoff");
            }
            winner != scores[0]
        }
        Event::CondorcetMiss => winner != c.condorcet.ok_or("no Condorcet winner")?,
        Event::MajorityMiss => winner != c.majority.ok_or("no first-choice majority")?,
        Event::Upward | Event::Downward => {
            let (up, down) = exact::paradoxes(p, c);
            m.change = if plan.event == Event::Upward {
                up
            } else {
                down
            };
            m.change.is_some()
        }
        Event::Removal => {
            let mut unknown = false;
            for i in 0..p.candidates {
                if i == winner {
                    continue;
                }
                let q = remove(p, i);
                let check = count(&q, plan.cutoff).expect("valid reduced profile");
                let after = &check.decisions[a];
                if after.winner.is_none() || !after.tiebreaks.is_empty() {
                    unknown = true;
                    continue;
                }
                if after.winner != Some(winner - usize::from(i < winner)) {
                    m.removed = Some(i);
                    m.change = Some(q);
                    break;
                }
            }
            if unknown && m.change.is_none() {
                return Err("undecided deletion and no verified change");
            }
            m.change.is_some()
        }
        Event::Tie => unreachable!(),
    };
    Ok(m)
}

fn validate(p: &Plan) -> Result<(), String> {
    if !(2..=26).contains(&p.candidates)
        || !(1..=100_000).contains(&p.voters)
        || p.cutoff > 5
        || p.examples > 100
        || !(1..=10_000_000).contains(&p.trials)
        || p.pair.iter().any(|&i| i >= 5)
        || (p.model == Model::StrictStars && p.candidates > 6)
    {
        return Err("invalid bounds (2–26 names, at most 6 for strict stars, 1–100000 voters, 1–10000000 trials, 0–100 examples, 0–5 cutoff)".into());
    }
    Ok(())
}

/// Generate a particular one-based trial without running earlier trials.
pub fn sample(p: &Plan, id: usize) -> Result<Profile, String> {
    validate(p)?;
    if id == 0 || id > p.trials {
        return Err("trial ID outside plan".into());
    }
    Ok(generated(p, id))
}

/// Sensitivity check on generated ballots. Each voter independently orders
/// every equal-score group. Report no partial counts when the product is large.
pub const COMPLETION_LIMIT: usize = 4096;

#[derive(Debug, Serialize, PartialEq, Eq)]
pub struct Completions {
    pub winners: Vec<usize>,
    pub unresolved: usize,
}

pub fn completions(p: &Plan, trial: usize) -> Result<Option<Completions>, String> {
    let profile = sample(p, trial)?;
    if !p.model.completes_ties() {
        return Err("choose a ranking rule for equal scores".into());
    }
    let mut orders = profile.rankings.ok_or("expected rankings")?;
    // Store a Fisher–Yates swap for every non-trivial choice, then enumerate
    // all mixed-radix digits. Repeated ballots still represent different people.
    let mut swaps = Vec::new();
    let mut total = 1;
    for (voter, (row, order)) in profile.rows.iter().zip(&orders).enumerate() {
        let mut first = 0;
        for i in 1..order.len() {
            if row[order[i]] != row[order[i - 1]] {
                first = i;
            } else {
                let width = i - first + 1;
                total *= width;
                if total > COMPLETION_LIMIT {
                    return Ok(None);
                }
                swaps.push((voter, i, width));
            }
        }
    }
    let mut counts = Completions {
        winners: vec![0; p.candidates],
        unresolved: 0,
    };
    for mut code in 0..total {
        let mut undo = Vec::with_capacity(swaps.len());
        for &(voter, i, width) in &swaps {
            let j = i - code % width;
            orders[voter].swap(i, j);
            undo.push((voter, i, j));
            code /= width;
        }
        match super::runoff(&orders, p.candidates).0.winner {
            Some(id) => counts.winners[id] += 1,
            None => counts.unresolved += 1,
        }
        for (voter, i, j) in undo.into_iter().rev() {
            orders[voter].swap(i, j);
        }
    }
    Ok(Some(counts))
}

/// What one trial adds to the selected rate.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Verdict {
    Hit,
    Miss,
    /// The trial leaves the denominator for this reason.
    Excluded(&'static str),
}

/// Validate a plan and apply the method an event implies, exactly as `run` does.
pub fn prepare(mut p: Plan) -> Result<Plan, String> {
    validate(&p)?;
    if p.event == Event::ThreeWinners && p.candidates < 3 {
        return Err("three winners require at least three names".into());
    }
    if matches!(p.event, Event::Reversal | Event::ThreeWinners) {
        p.pair[0] = 0;
    }
    if matches!(p.event, Event::Upward | Event::Downward) {
        if p.candidates != 3 || p.model != Model::Rankings {
            return Err("monotonicity needs --model rankings and three candidates".into());
        }
        p.pair[0] = 1;
    }
    if p.event == Event::Removal && p.candidates < 3 {
        return Err("removal requires at least three names".into());
    }
    if p.event == Event::Different && p.pair[0] == p.pair[1] {
        return Err("select two different methods".into());
    }
    if p.model == Model::Rankings
        && (matches!(p.pair[0], 0 | 3)
            || (p.event == Event::Different && matches!(p.pair[1], 0 | 3)))
    {
        return Err("rankings cannot supply stars or approval marks".into());
    }
    Ok(p)
}

fn judged(p: &Plan, id: usize) -> Result<(Profile, Count, Result<Match, &'static str>), String> {
    let profile = generated(p, id);
    let c = count(&profile, p.cutoff)?;
    let m = evaluate(p, &profile, &c);
    Ok((profile, c, m))
}

/// Inspect a trial, including the changed ballots behind a reversal of a result.
pub fn inspect(p: &Plan, id: usize) -> Result<(Verdict, Example), String> {
    let p = prepare(p.clone())?;
    if id == 0 || id > p.trials {
        return Err("trial ID outside plan".into());
    }
    let (profile, result, judgement) = judged(&p, id)?;
    let (outcome, change, removed) = match judgement {
        Ok(m) if m.yes => (Verdict::Hit, m.change, m.removed),
        Ok(_) => (Verdict::Miss, None, None),
        Err(reason) => (Verdict::Excluded(reason), None, None),
    };
    Ok((
        outcome,
        Example {
            trial: id,
            profile,
            result,
            change,
            removed,
        },
    ))
}

/// Adding the verdicts for trials 1 to `trials` reproduces the selected rate.
pub fn verdict(p: &Plan, id: usize) -> Result<Verdict, String> {
    Ok(inspect(p, id)?.0)
}

/// Compare all methods on matched trials. Only examples passing the requested event are saved.
/// Running totals for one block of trials. Every total adds up, and each block keeps its own
/// best examples, so blocks merged in trial order give exactly the report of a single pass.
#[derive(Default)]
struct Tally {
    selected: Rate,
    reasons: BTreeMap<String, usize>,
    comparisons: BTreeMap<String, Pair>,
    tie_steps: BTreeMap<String, usize>,
    /// Sorted by (ballot kinds, distinct ballots, trial): the simplest examples first.
    examples: Vec<((usize, usize, usize), Example)>,
}
impl Rate {
    fn merge(&mut self, other: Rate) {
        self.hits += other.hits;
        self.eligible += other.eligible;
    }
}
impl Tally {
    fn merge(&mut self, other: Tally, keep: usize) {
        self.selected.merge(other.selected);
        for (k, n) in other.reasons {
            *self.reasons.entry(k).or_default() += n;
        }
        for (k, n) in other.tie_steps {
            *self.tie_steps.entry(k).or_default() += n;
        }
        for (k, o) in other.comparisons {
            let pair = self.comparisons.entry(k).or_default();
            pair.decided.merge(o.decided);
            pair.plain.merge(o.plain);
            pair.left_only += o.left_only;
            pair.right_only += o.right_only;
            pair.neither += o.neither;
        }
        self.examples.extend(other.examples);
        self.examples.sort_by_key(|(key, _)| *key);
        self.examples.truncate(keep);
    }
}

fn tally(
    p: &Plan,
    pairs: &[(usize, usize, String)],
    trials: RangeInclusive<usize>,
) -> Result<Tally, String> {
    let mut t = Tally::default();
    for trial in trials {
        let (profile, c, judgement) = judged(p, trial)?;
        for (method, d) in METHODS.iter().zip(&c.decisions) {
            for step in &d.tiebreaks {
                let label = step.split(" · ").take(3).collect::<Vec<_>>().join(" · ");
                *t.tie_steps
                    .entry(format!("{method} / {label}"))
                    .or_default() += 1;
            }
        }
        for (i, j, label) in pairs {
            let (a, b) = (&c.decisions[*i], &c.decisions[*j]);
            let pair = t.comparisons.entry(label.clone()).or_default();
            match (a.winner, b.winner) {
                (Some(x), Some(y)) => {
                    pair.decided.add(x != y);
                    if a.tiebreaks.is_empty() && b.tiebreaks.is_empty() {
                        pair.plain.add(x != y)
                    }
                }
                (Some(_), None) => pair.left_only += 1,
                (None, Some(_)) => pair.right_only += 1,
                _ => pair.neither += 1,
            }
        }
        match judgement {
            Err(reason) => *t.reasons.entry(reason.into()).or_default() += 1,
            Ok(m) => {
                t.selected.add(m.yes);
                if m.yes && p.examples > 0 {
                    let rows = profile.rows.iter().collect::<BTreeSet<_>>().len();
                    let kinds = if let Some(orders) = &profile.rankings
                        && p.model.completes_ties()
                    {
                        orders.iter().collect::<BTreeSet<_>>().len()
                    } else if p.model == Model::StrictStars {
                        profile
                            .rows
                            .iter()
                            .map(|r| {
                                let mut ids: Vec<_> = (0..r.len()).collect();
                                ids.sort_by_key(|&i| r[i]);
                                ids
                            })
                            .collect::<BTreeSet<_>>()
                            .len()
                    } else {
                        rows
                    };
                    let key = (kinds, rows, trial);
                    let pos = t.examples.partition_point(|(other, _)| *other < key);
                    if pos < p.examples {
                        let example = Example {
                            trial,
                            profile,
                            result: c,
                            change: m.change,
                            removed: m.removed,
                        };
                        t.examples.insert(pos, (key, example));
                        t.examples.truncate(p.examples);
                    }
                }
            }
        }
    }
    Ok(t)
}

/// Run a study on every available core. The report is the same for any number of cores.
pub fn run(p: Plan) -> Result<Report, String> {
    run_on(p, 0)
}

/// Run a study split into at most `threads` blocks of consecutive trials, one thread each;
/// 0 means one per available core (one in WebAssembly, which has no threads here).
pub fn run_on(p: Plan, threads: usize) -> Result<Report, String> {
    let p = prepare(p)?;
    let threads = match threads {
        0 => std::thread::available_parallelism().map_or(1, |n| n.get()),
        n => n,
    };
    let pairs: Vec<_> = METHODS
        .iter()
        .enumerate()
        .flat_map(|(i, a)| {
            METHODS
                .iter()
                .enumerate()
                .skip(i + 1)
                .map(move |(j, b)| (i, j, format!("{a} / {b}")))
        })
        .collect();
    let size = p.trials.div_ceil(threads.clamp(1, p.trials.max(1)));
    let blocks: Vec<_> = (1..=p.trials)
        .step_by(size.max(1))
        .map(|first| first..=(first + size - 1).min(p.trials))
        .collect();
    let tallies: Vec<Result<Tally, String>> = if blocks.len() < 2 {
        blocks.into_iter().map(|b| tally(&p, &pairs, b)).collect()
    } else {
        std::thread::scope(|s| {
            let running: Vec<_> = blocks
                .into_iter()
                .map(|b| {
                    let (p, pairs) = (&p, &pairs);
                    s.spawn(move || tally(p, pairs, b))
                })
                .collect();
            running
                .into_iter()
                .map(|h| h.join().unwrap_or_else(|e| std::panic::resume_unwind(e)))
                .collect()
        })
    };
    let mut total = Tally::default();
    for t in tallies {
        total.merge(t?, p.examples);
    }
    let mut out = Report {
        generator: "splitmix64-v1".into(),
        plan: p,
        methods: METHODS.map(String::from),
        selected: total.selected,
        comparisons: total.comparisons,
        reasons: total.reasons,
        tie_steps: total.tie_steps,
        examples: total.examples.into_iter().map(|(_, e)| e).collect(),
    };
    for pair in out.comparisons.values_mut() {
        pair.decided.summarize();
        pair.plain.summarize();
    }
    out.selected.summarize();
    Ok(out)
}

pub mod splitting;
