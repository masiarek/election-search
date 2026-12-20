//! Run the command-line client the way a reader would: count a file, replay a saved study
//! and reject bad input with a message and a failing exit code.
use serde_json::Value;
use std::{fs, path::PathBuf, process::Command};

fn run(args: &[&str]) -> (bool, String, String) {
    let out = Command::new(env!("CARGO_BIN_EXE_election-search"))
        .args(args)
        .current_dir(env!("CARGO_MANIFEST_DIR"))
        .output()
        .expect("run the client");
    (
        out.status.success(),
        String::from_utf8(out.stdout).unwrap(),
        String::from_utf8(out.stderr).unwrap(),
    )
}

fn json(args: &[&str]) -> Value {
    let (ok, stdout, stderr) = run(args);
    assert!(ok, "{args:?} failed: {stderr}");
    serde_json::from_str(&stdout).unwrap()
}

/// A file in the system temporary folder, removed when dropped.
struct Scratch(PathBuf);
impl Scratch {
    fn new(name: &str, contents: &str) -> Self {
        let path =
            std::env::temp_dir().join(format!("election-search-{}-{name}", std::process::id()));
        fs::write(&path, contents).unwrap();
        Self(path)
    }
    fn arg(&self) -> &str {
        self.0.to_str().unwrap()
    }
}
impl Drop for Scratch {
    fn drop(&mut self) {
        let _ = fs::remove_file(&self.0);
    }
}

#[test]
fn count_reads_a_profile_file() {
    // C03: three voters score 5, 4, 3 and two score 0, 3, 5.
    let r = json(&["count", "reference/ann.json", "--json"]);
    assert_eq!(r["stars"], serde_json::json!([15, 18, 19]));
    assert_eq!(
        r["decisions"][0]["winner"], 1,
        "Bob wins the STAR runoff 3–2"
    );
    let (ok, text, _) = run(&["count", "reference/ann.json"]);
    assert!(ok && text.contains("STAR") && text.contains("Runoff C 2 to B 3"));
}

#[test]
fn a_trial_matches_its_published_ballots() {
    let shown = json(&["simulate", "--seed", "42", "--trial", "3189", "--json"]);
    let saved: Value =
        serde_json::from_str(&fs::read_to_string("reference/trial-3-03189.json").unwrap()).unwrap();
    assert_eq!(shown, saved);
    assert!(!run(&["simulate", "--trials", "10", "--trial", "11"]).0);
}

#[test]
fn replay_confirms_a_study_and_catches_edits() {
    let (ok, saved, err) = run(&[
        "simulate",
        "--event",
        "reversal",
        "--trials",
        "300",
        "--examples",
        "2",
        "--json",
    ]);
    assert!(ok, "{err}");
    let study = Scratch::new("study.json", &saved);
    let (ok, text, err) = run(&["replay", study.arg()]);
    assert!(ok, "{err}");
    assert!(text.contains("Verified 2 example(s)"), "{text}");

    let mut report: Value = serde_json::from_str(&saved).unwrap();
    report["selected"]["hits"] = (report["selected"]["hits"].as_u64().unwrap() + 1).into();
    let edited = Scratch::new("edited-rate.json", &report.to_string());
    let (ok, _, err) = run(&["replay", edited.arg()]);
    assert!(!ok && err.contains("differs"), "{err}");

    let mut report: Value = serde_json::from_str(&saved).unwrap();
    let row = &mut report["examples"][0]["profile"]["rows"][0];
    row[0] = if row[0] == 5 { 4.into() } else { 5.into() };
    let edited = Scratch::new("edited-ballot.json", &report.to_string());
    assert!(!run(&["replay", edited.arg()]).0);

    report["examples"] = serde_json::json!([]);
    let edited = Scratch::new("missing-examples.json", &report.to_string());
    assert!(!run(&["replay", edited.arg()]).0);
}

#[test]
fn replay_handles_spatial_studies_without_examples() {
    // A study can request totals only, or have no matches to save.
    for (model, method, examples) in [
        ("spatial", "rcv-irv", "0"),
        ("spatial", "rr", "3"),
        ("clustered", "rcv-irv", "0"),
        ("map", "rr", "3"),
    ] {
        let mut r = json(&[
            "simulate",
            "--model",
            model,
            "--trials",
            "100",
            "--event",
            "condorcet-miss",
            "--method",
            method,
            "--examples",
            examples,
            "--json",
        ]);
        assert_eq!(r["examples"], serde_json::json!([]));
        assert_eq!(r["selected"]["hits"] == 0, method == "rr");
        let saved = Scratch::new("spatial.json", &r.to_string());
        assert!(run(&["replay", saved.arg()]).0);

        r["reasons"]["first method unresolved"] = 101.into();
        let edited = Scratch::new("edited-exclusions.json", &r.to_string());
        assert!(!run(&["replay", edited.arg()]).0);
    }
}

#[test]
fn bad_input_fails_with_a_reason() {
    let six = Scratch::new(
        "six-stars.json",
        r#"{"kind":"scores","candidates":3,"rows":[[6,0,0]]}"#,
    );
    let (ok, _, err) = run(&["count", six.arg()]);
    assert!(!ok && err.contains("row 1"), "{err}");
    let repeat = Scratch::new(
        "repeat.json",
        r#"{"kind":"rankings","candidates":3,"rows":[[0,0,1]]}"#,
    );
    assert!(!run(&["count", repeat.arg()]).0);
    let (ok, _, err) = run(&["simulate", "--candidates", "7"]);
    assert!(!ok && err.contains("at most 6"), "{err}");
    let (ok, _, err) = run(&["simulate", "--method", "star", "--against", "star"]);
    assert!(!ok && err.contains("two different methods"), "{err}");
    assert!(!run(&["count", "no-such-file.json"]).0);
}

#[test]
fn threads_option_keeps_the_report() {
    let base = [
        "simulate", "--event", "reversal", "--trials", "500", "--json",
    ];
    let all = json(&base);
    for threads in ["1", "4"] {
        assert_eq!(all, json(&[&base[..], &["--threads", threads]].concat()));
    }
}
