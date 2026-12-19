//! Recount the two pinned synthetic VSE Sim studies. See VSE.md for the export.
use serde::Deserialize;
use std::{
    env, fs,
    io::{BufRead, BufReader},
    path::PathBuf,
};

#[derive(Deserialize)]
struct Election {
    utility: Vec<[f64; 6]>,
    scenarios: [(Vec<[usize; 6]>, usize, f64); 5],
}

// The source drops the lowest candidate ID in a positive tie for last.
// Eliminating zero-vote candidates in a different order cannot change the winner.
fn runoff(orders: &[[usize; 6]]) -> usize {
    let mut active = [true; 6];
    loop {
        let mut counts = [0; 6];
        for row in orders {
            let c = *row.iter().find(|&&id| active[id]).unwrap();
            counts[c] += 1;
            if counts[c] > 20 {
                return c;
            }
        }
        let low = (0..6)
            .filter(|&i| active[i])
            .min_by_key(|&i| (counts[i], i))
            .unwrap();
        active[low] = false;
    }
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let dir = PathBuf::from(
        env::args_os()
            .nth(1)
            .expect("supply a synthetic export directory"),
    );
    let revision = fs::read_to_string(dir.join("revision"))?;
    let (vectors, published): (bool, [f64; 5]) = match revision.trim() {
        "38516893a05d566c1eb4a307c19fd993f9e5ff71" => (false, [86.58, 82.15, 72.97, 65.43, 60.50]),
        "558e6568f0aa2abe6d76234e4916b31d8abc9669" => (true, [86.81, 86.29, 82.34, 78.87, 77.28]),
        _ => return Err("unexpected model revision".into()),
    };
    let mut gain = [0.; 5];
    let mut total = [0.; 5];
    let mut squares = [0.; 5];
    let mut gap = 0.;
    for chunk in 0..10 {
        let mut count = 0;
        let stream = BufReader::new(fs::File::open(dir.join(format!("{chunk}.jsonl")))?);
        for line in stream.lines() {
            let e: Election = serde_json::from_str(&line?)?;
            let mut utility = [0.; 6];
            assert_eq!(e.utility.len(), 40);
            for row in e.utility {
                for (sum, u) in utility.iter_mut().zip(row) {
                    *sum += u / 40.;
                }
            }
            let base = utility.iter().sum::<f64>() / 6.;
            let optimum = utility.into_iter().reduce(f64::max).unwrap();
            let diff = optimum - base;
            gap += diff;
            for (s, (mut rows, expected, vse)) in e.scenarios.into_iter().enumerate() {
                assert_eq!(rows.len(), 40);
                for ballot in &mut rows {
                    let mut sorted = *ballot;
                    sorted.sort_unstable();
                    assert_eq!(sorted, [0, 1, 2, 3, 4, 5]);
                    if vectors {
                        sorted.sort_by_key(|&c| std::cmp::Reverse(ballot[c]));
                        *ballot = sorted;
                    }
                }
                let elected = runoff(&rows);
                assert_eq!(elected, expected, "winner differs at {chunk}/{count}/{s}");
                let g = utility[elected] - base;
                let value = if diff.abs() < 1e-14 { 0. } else { g / diff };
                assert!(
                    (value - vse).abs() < 1e-9,
                    "VSE differs at {chunk}/{count}/{s}"
                );
                gain[s] += g;
                total[s] += value;
                squares[s] += value * value;
            }
            count += 1;
        }
        assert_eq!(count, 1500);
    }
    let n = 15_000.;
    for i in 0..5 {
        let mean = total[i] / n;
        let half = 1.96 * ((squares[i] - n * mean * mean) / (n - 1.) / n).sqrt();
        println!(
            "{}% strategic    mean {:.6}% ± {:.4} pp    pooled {:.6}%",
            i * 25,
            mean * 100.,
            half * 100.,
            gain[i] * 100. / gap
        );
        assert!((mean * 100. - published[i]).abs() < 0.005);
    }
    Ok(())
}
