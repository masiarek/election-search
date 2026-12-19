//! Reproduce the vote-splitting study without network access or real ballots.
fn main() -> Result<(), String> {
    let result = election_search::study::splitting::run()?;
    println!(
        "{}",
        serde_json::to_string(&result).map_err(|e| e.to_string())?
    );
    Ok(())
}
