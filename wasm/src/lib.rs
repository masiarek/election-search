//! WebAssembly entry points for the website's simulator.
//! The browser sends one JSON request and reads one JSON reply. Every count runs the
//! library's own code, so a browser result and the matching `cargo run` command agree.
use election_search::{
    count, exact,
    study::{self, Plan, Verdict},
};
use serde::Deserialize;
use serde_json::{Value, json};
use std::{
    alloc::{Layout, alloc, dealloc},
    collections::BTreeMap,
    sync::Mutex,
};

/// The browser keeps at most this many hit trial IDs per chunk as examples.
const EXAMPLE_IDS: usize = 3;
static REPLY: Mutex<Vec<u8>> = Mutex::new(Vec::new());

#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "kebab-case", deny_unknown_fields)]
enum Request {
    /// Judge trials `start` to `end` (one-based, inclusive) against the plan's event.
    Trials {
        plan: Plan,
        start: usize,
        end: usize,
    },
    /// Generate and count one trial for display.
    Election { plan: Plan, trial: usize },
    /// Count every compatible ranking assignment for a small tied-score example.
    Completions { plan: Plan, trial: usize },
    /// Exact RCV-IRV and Ranked Robin totals for three candidates and uniform rankings.
    Exact { voters: usize },
}

fn answer(input: &[u8]) -> Result<Value, String> {
    match serde_json::from_slice(input).map_err(|e| e.to_string())? {
        Request::Trials { plan, start, end } => {
            let plan = study::prepare(plan)?;
            if start == 0 || start > end || end > plan.trials {
                return Err("trial range outside plan".into());
            }
            let (mut hits, mut eligible) = (0, 0);
            let mut examples = Vec::new();
            let mut last_hit = None;
            let mut reasons = BTreeMap::new();
            for id in start..=end {
                match study::verdict(&plan, id)? {
                    Verdict::Hit => {
                        last_hit = Some(id);
                        hits += 1;
                        eligible += 1;
                        if examples.len() < EXAMPLE_IDS {
                            examples.push(id);
                        }
                    }
                    Verdict::Miss => eligible += 1,
                    Verdict::Excluded(why) => *reasons.entry(why).or_insert(0) += 1,
                }
            }
            Ok(
                json!({"plan": plan, "hits": hits, "eligible": eligible, "reasons": reasons, "examples": examples, "last_hit": last_hit}),
            )
        }
        Request::Completions { plan, trial } => Ok(
            json!({"limit": study::COMPLETION_LIMIT, "counts": study::completions(&plan, trial)?}),
        ),
        Request::Election { plan, trial } => {
            let (outcome, example) = study::inspect(&plan, trial)?;
            let after = example
                .change
                .as_ref()
                .map(|p| count(p, plan.cutoff))
                .transpose()?;
            let verdict = match outcome {
                Verdict::Hit => json!("hit"),
                Verdict::Miss => json!("miss"),
                Verdict::Excluded(why) => json!(why),
            };
            Ok(
                json!({"profile": example.profile, "result": example.result, "verdict": verdict,
                      "change": example.change, "removed": example.removed, "after": after}),
            )
        }
        Request::Exact { voters } => {
            let t = exact::enumerate(voters, 0)?;
            Ok(json!({
                "different": t.different, "both_decided": t.both_decided,
                "different_plain": t.different_plain, "both_plain": t.both_plain,
            }))
        }
    }
}

/// Reserve `len` bytes for a request.
#[unsafe(no_mangle)]
pub extern "C" fn reserve(len: usize) -> *mut u8 {
    match Layout::array::<u8>(len.max(1)) {
        // SAFETY: the layout has a nonzero size.
        Ok(layout) => unsafe { alloc(layout) },
        Err(_) => std::ptr::null_mut(),
    }
}

/// Free a buffer from `reserve`.
///
/// # Safety
/// `ptr` and `len` must come from one earlier `reserve` call, and the buffer must not be used again.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn release(ptr: *mut u8, len: usize) {
    if let Ok(layout) = Layout::array::<u8>(len.max(1)) {
        // SAFETY: guaranteed by the caller.
        unsafe { dealloc(ptr, layout) }
    }
}

/// Answer the JSON request in `ptr[..len]` and return the reply's length. Read it at `reply()`.
///
/// # Safety
/// `ptr` must point to `len` readable bytes, such as a buffer from `reserve`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn call(ptr: *const u8, len: usize) -> usize {
    // SAFETY: guaranteed by the caller.
    let input = unsafe { std::slice::from_raw_parts(ptr, len) };
    let reply = answer(input).unwrap_or_else(|error| json!({ "error": error }));
    let mut out = REPLY.lock().unwrap_or_else(|e| e.into_inner());
    *out = serde_json::to_vec(&reply).unwrap_or_default();
    out.len()
}

/// The start of the last reply. It stays valid until the next `call`.
#[unsafe(no_mangle)]
pub extern "C" fn reply() -> *const u8 {
    REPLY.lock().unwrap_or_else(|e| e.into_inner()).as_ptr()
}
