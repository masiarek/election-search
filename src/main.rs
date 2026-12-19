use clap::{Parser, Subcommand};
use election_search::{
    Count, Kind, METHODS, Profile, count, exact,
    study::{self, Event, Model, Plan, Rate},
};
use std::{collections::BTreeMap, fs, path::PathBuf, process::ExitCode};

#[derive(Parser)]
#[command(
    version,
    about = "Find, count and compare synthetic elections. Use --json for full evidence."
)]
struct Cli {
    /// Print the full result as JSON.
    #[arg(long, global = true)]
    json: bool,
    #[command(subcommand)]
    command: Cmd,
}

#[derive(Subcommand)]
enum Cmd {
    /// Measure a frequency and print a few simple examples.
    Simulate {
        /// How the invented voters fill in their ballots.
        #[arg(long, value_enum, default_value = "strict-stars")]
        model: Model,
        /// Candidates per election (2–26, at most 6 for strict-stars).
        #[arg(long, default_value_t = 3)]
        candidates: usize,
        /// Voters per election (1–100000).
        #[arg(long, default_value_t = 17)]
        voters: usize,
        /// Lowest star score that counts as an Approval vote (0–5).
        #[arg(long, default_value_t = 3)]
        cutoff: usize,
        /// Number of independent elections to simulate.
        #[arg(long, default_value_t = 10000)]
        trials: usize,
        /// Inspect a single one-based trial instead of measuring a frequency.
        /// With --json, emit a Profile usable by the count command.
        #[arg(long)]
        trial: Option<usize>,
        /// Starting number for the random voters. The same seed gives the same elections.
        #[arg(long, default_value_t = 42)]
        seed: u64,
        /// First method or the one to test. STAR, RCV-IRV, RR, Approval, Plurality.
        #[arg(long,default_value="rcv-irv",value_parser=method)]
        method: usize,
        /// Second method for --event different.
        #[arg(long,default_value="rr",value_parser=method)]
        against: usize,
        /// The question to measure.
        #[arg(long, value_enum, default_value = "different")]
        event: Event,
        /// How many of the simplest matching elections to print.
        #[arg(long, default_value_t = 3)]
        examples: usize,
        /// Leave out elections where a method used a tiebreak.
        #[arg(long)]
        no_tiebreaks: bool,
        /// Threads to share the trials; 0 uses every core. The report is the same either way.
        #[arg(long, default_value_t = 0)]
        threads: usize,
    },
    /// Enumerate every strict ranking profile for three candidates.
    Exact {
        /// Voters per election (1–24).
        #[arg(long, default_value_t = 17)]
        voters: usize,
        /// How many examples of each event to print.
        #[arg(long, default_value_t = 3)]
        examples: usize,
    },
    /// Count a Profile JSON file with zero-based candidate IDs.
    Count {
        path: PathBuf,
        /// Lowest star score that counts as an Approval vote (0–5).
        #[arg(long, default_value_t = 3)]
        cutoff: usize,
    },
    /// Repeat a saved simulation and verify the selected counts and any saved examples.
    Replay { path: PathBuf },
}
fn method(name: &str) -> Result<usize, String> {
    match name.to_ascii_lowercase().as_str() {
        "star" => Ok(0),
        "rcv-irv" | "irv" => Ok(1),
        "rr" | "ranked robin" | "ranked-robin" => Ok(2),
        "approval" => Ok(3),
        "plurality" => Ok(4),
        _ => Err(format!("unknown method {name}")),
    }
}
fn name(i: usize) -> char {
    (b'A' + i as u8) as char
}
fn show(p: &Profile, c: &Count) {
    let mut groups = BTreeMap::new();
    for (i, r) in p.rows.iter().enumerate() {
        let order = p.rankings.as_ref().map(|o| &o[i]);
        *groups.entry((r, order)).or_insert(0) += 1;
    }
    let ranking = |row: &[usize]| {
        row.iter()
            .map(|&i| name(i).to_string())
            .collect::<Vec<_>>()
            .join(" > ")
    };
    println!(
        "  {:?}   {}",
        p.kind,
        (0..p.candidates).map(name).collect::<String>()
    );
    for ((row, order), n) in groups {
        let value = match p.kind {
            Kind::Rankings | Kind::Choices => ranking(row),
            _ => format!("{row:?}"),
        };
        match order {
            Some(o) => println!("  {n:>5} × {value}   {}", ranking(o)),
            None => println!("  {n:>5} × {value}"),
        }
    }
    for (method, r) in METHODS.iter().zip(&c.decisions) {
        if r.available() {
            println!(
                "  {method:<13} {} {}",
                r.winner
                    .map(|i| name(i).to_string())
                    .unwrap_or_else(|| "unresolved".into()),
                r.tiebreaks.join(", ")
            );
        } else {
            println!(
                "  {method:<13} {}",
                r.reason.as_deref().unwrap_or("unavailable")
            );
        }
    }
    if !c.stars.is_empty() {
        println!("  Stars {:?}, approvals {:?}", c.stars, c.approvals);
        if let (Some([a, b]), Some([x, y, z])) = (c.finalists, c.runoff) {
            println!("  Runoff {} {x} to {} {y}, equal {z}", name(a), name(b));
        }
    }
    for (idx, round) in c.rounds.iter().enumerate() {
        let terms = round
            .iter()
            .enumerate()
            .filter_map(|(i, x)| x.map(|k| format!("{} {k}", name(i))))
            .collect::<Vec<_>>();
        println!("  Round {}   {}", idx + 1, terms.join(", "));
    }
    if !c.pairs.is_empty() {
        if p.rankings.is_some() {
            println!("  Head-to-head votes from rankings by row {:?}", c.pairs);
        } else {
            println!("  Head-to-head votes by row {:?}", c.pairs);
        }
    }
    if p.kind == Kind::Approvals {
        println!("  Approvals {:?}", c.approvals);
    }
    if p.kind == Kind::Choices {
        println!("  First choices {:?}", c.first);
    }
}
fn rate(n: u64, d: u64) -> String {
    if d == 0 {
        "undefined (0 eligible)".into()
    } else {
        format!("{n}/{d} ({:.3}%)", 100. * n as f64 / d as f64)
    }
}
fn line(r: &Rate) -> String {
    rate(r.hits as u64, r.eligible as u64)
}
fn json(x: &impl serde::Serialize) -> Result<(), String> {
    println!(
        "{}",
        serde_json::to_string_pretty(x).map_err(|e| e.to_string())?
    );
    Ok(())
}
fn read<T: serde::de::DeserializeOwned>(path: &PathBuf) -> Result<T, String> {
    serde_json::from_slice(&fs::read(path).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}
fn execute(cli: Cli) -> Result<(), String> {
    match cli.command {
        Cmd::Count { path, cutoff } => {
            let p: Profile = read(&path)?;
            let result = count(&p, cutoff)?;
            if cli.json {
                return json(&result);
            }
            show(&p, &result);
        }
        Cmd::Replay { path } => {
            let r: study::Report = read(&path)?;
            if r.generator != "splitmix64-v1" {
                return Err("need a saved v1 simulation".into());
            }
            for e in &r.examples {
                if count(&e.profile, r.plan.cutoff)? != e.result {
                    return Err(format!("count mismatch at trial {}", e.trial));
                }
                if let Some(q) = &e.change {
                    count(q, r.plan.cutoff)?;
                }
            }
            let repeated = study::run(r.plan.clone())?;
            if r.examples != repeated.examples
                || r.selected.hits != repeated.selected.hits
                || r.selected.eligible != repeated.selected.eligible
                || r.reasons != repeated.reasons
            {
                return Err("saved evidence differs from seeded replay".into());
            }
            if cli.json {
                return json(&repeated);
            }
            println!(
                "Verified {} example(s) and reproduced the selected rate {}",
                r.examples.len(),
                line(&repeated.selected)
            );
        }
        Cmd::Exact { voters, examples } => {
            let t = exact::enumerate(voters, examples)?;
            if cli.json {
                return json(&t);
            }
            println!(
                "Three candidates · {voters} voters · {} patterns · {} equally likely ordered elections",
                t.patterns, t.ordered
            );
            println!(
                "RCV-IRV / Ranked Robin  {}",
                rate(t.different, t.both_decided)
            );
            println!(
                "Without tiebreaks       {}",
                rate(t.different_plain, t.both_plain)
            );
            println!("Upward                  {}", rate(t.upward, t.irv_decided));
            println!(
                "Downward                {}",
                rate(t.downward, t.irv_decided)
            );
            println!("Both directions         {}", rate(t.overlap, t.irv_decided));
            for p in &t.disagreements {
                println!("\nDifferent winners without a tiebreak");
                show(p, &count(p, 3)?);
            }
            for (label, items) in [("Upward", t.raises), ("Downward", t.drops)] {
                for (p, q) in items {
                    println!("\n{label} · before");
                    show(&p, &count(&p, 3)?);
                    println!("{label} · after");
                    show(&q, &count(&q, 3)?);
                }
            }
        }
        Cmd::Simulate {
            model,
            candidates,
            voters,
            cutoff,
            trials,
            trial,
            seed,
            method,
            against,
            event,
            examples,
            no_tiebreaks,
            threads,
        } => {
            let plan = Plan {
                model,
                candidates,
                voters,
                cutoff,
                trials,
                seed,
                pair: [method, against],
                event,
                examples,
                no_tiebreaks,
            };
            if let Some(id) = trial {
                let p = study::sample(&plan, id)?;
                if cli.json {
                    return json(&p);
                }
                println!("Trial {id} · {model:?} · seed {seed} · Approval cutoff {cutoff}");
                show(&p, &count(&p, cutoff)?);
                return Ok(());
            }
            let r = study::run_on(plan, threads)?;
            if cli.json {
                return json(&r);
            }
            println!(
                "{model:?} · {candidates} candidates · {voters} voters · {trials} trials · seed {seed} · Approval cutoff {cutoff}"
            );
            let method_label = if event == Event::ThreeWinners {
                METHODS[..3].join(" / ")
            } else if event == Event::Different {
                format!("{} / {}", METHODS[r.plan.pair[0]], METHODS[r.plan.pair[1]])
            } else {
                METHODS[r.plan.pair[0]].to_owned()
            };
            println!("{event:?} · {} · {}", method_label, line(&r.selected));
            if let Some([lo, hi]) = r.selected.wilson95 {
                println!("95% Wilson interval {lo:.3}% to {hi:.3}%");
            }
            for (why, k) in r.reasons {
                println!("Excluded {k}   {why}");
            }
            println!("\nDifferent winners       Both decided     Without tiebreaks");
            for (label, p) in r.comparisons {
                if p.decided.eligible > 0 {
                    println!("{label:<26} {:<23} {}", line(&p.decided), line(&p.plain));
                }
            }
            for (step, n) in r.tie_steps {
                println!("{n:>7}   {step}");
            }
            println!("\n{} examples saved", r.examples.len());
            for e in r.examples {
                println!("\nTrial {}", e.trial);
                show(&e.profile, &e.result);
                if let Some(q) = e.change {
                    if let Some(i) = e.removed {
                        println!("Removed {}, relabel survivors in original order", name(i));
                    }
                    println!("After change");
                    show(&q, &count(&q, cutoff)?);
                }
            }
        }
    }
    Ok(())
}

fn main() -> ExitCode {
    if let Err(error) = execute(Cli::parse()) {
        eprintln!("{error}");
        ExitCode::FAILURE
    } else {
        ExitCode::SUCCESS
    }
}
