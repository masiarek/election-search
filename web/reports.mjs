// Search and display a common, fully specified score profile. Only Rust
// chooses the finalists, breaks ties, eliminates candidates or picks winners.
import { cliArgs, METHODS } from "./engine.mjs";

export const comparisons = {
  three: [0, 1, 2], "star-rr": [0, 2], "star-irv": [0, 1], "rr-irv": [2, 1],
};
export const sizes = ["3-5", "3-9", "3-17", "4-11", "4-17"];
export function searchPlan(mode, size) {
  const [candidates, voters] = size.split("-").map(Number);
  return { model: "strict-stars", candidates, voters, seed: 42, trials: 10000000,
    cutoff: 3, examples: 0, pair: comparisons[mode].slice(0, 2),
    event: mode === "three" ? "three-winners" : "different",
    no_tiebreaks: mode === "three" && candidates === 4 };
}

// An existing simulator example can open directly in the finder when
// that exact trial is available under the finder's model and filters.
export function finderLink(plan, trial, r) {
  const size = plan.candidates + "-" + plan.voters;
  if (plan.model !== "strict-stars" || plan.seed !== 42 || !sizes.includes(size) ||
      r.decisions.slice(0, 3).some(d => d.winner === null)) return null;
  const mode = Object.keys(comparisons).find(key => {
    const candidate = searchPlan(key, size);
    return candidate.event === plan.event && (plan.event === "three-winners" ||
      candidate.pair.every(i => plan.pair.includes(i))) &&
      (!candidate.no_tiebreaks || r.decisions.slice(0, 3).every(d => !d.tiebreaks.length));
  });
  return mode ? "find.html?" + new URLSearchParams({ mode, size, trial }) + "#tabulation" : null;
}

export function replay(call, plan, trial) {
  const x = call({ op: "election", plan, trial });
  if (x.verdict !== "hit" || x.result.decisions.slice(0, 3).some(d => d.winner === null)) return null;
  return { ...x, plan, trial };
}

// The WASM range returns only its first three hits. Resume just past
// the last hit if all three were rejected for an undecided third method.
export function* findNext(call, plan, start, limit = 100000) {
  const last = Math.min(start + limit - 1, plan.trials);
  while (start <= last) {
    const end = Math.min(start + 255, last);
    const r = call({ op: "trials", plan, start, end });
    for (const trial of r.examples) {
      const x = replay(call, plan, trial);
      if (x) { yield { found: x }; return; }
    }
    start = (r.hits > r.examples.length ? r.examples.at(-1) : end) + 1;
    yield { next: start };
  }
}

export const letter = i => String.fromCharCode(65 + i);
const ids = rows => rows.map((_, i) => i);
const named = s => s.replace(/(?<!= )\[(\d+(?:, \d+)*)\]/g,
  (_, group) => group.split(", ").map(i => letter(Number(i))).join(", "));
const values = row => row.flatMap((v, i) => v === null ? [] : [letter(i) + " " + v]).join("   ");
const pct = (v, n) => (100 * v / n).toFixed(1) + "%";
const signed = v => v > 0 ? "+" + v : String(v);
const points = r => r.robin[0].map(w => w / 2);
const title = x => `Election Search · ${x.profile.candidates} candidates · ${x.profile.rows.length} voters · trial ${x.trial}`;

export function grouped(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = row.join(",");
    if (!groups.has(key)) groups.set(key, { count: 0, row,
      order: ids(row).sort((a, b) => row[b] - row[a]).map(letter).join(" > ") });
    groups.get(key).count++;
  }
  return [...groups.values()].sort((a, b) => b.count - a.count);
}

export function yaml(x) {
  return [`election_title: "${title(x)}"`, "voting_method: STAR", "num_winners: 1", "ballots: |-",
    ...[ids(x.result.stars).map(letter), ...x.profile.rows].map(row => "  " + row.join(",")), ""].join("\n");
}

export function winnerNotes(r) {
  const [star, irv, rr] = r.decisions.map(d => d.winner);
  const [a, b] = r.finalists;
  const rival = a === star ? b : a;
  const final = r.rounds.at(-1);
  const [yes, no] = [r.pairs[star][rival], r.pairs[rival][star]];
  const starNote = `${letter(star)} beats ${letter(rival)} ${yes}–${no} in the runoff.` +
    (r.decisions[0].tiebreaks.length ? " A tiebreak selected a finalist." : "");
  const irvNote = `${final[irv]} of ${final.reduce((s, v) => s + (v ?? 0), 0)} votes in round ${r.rounds.length}.`;
  const robinNote = r.condorcet !== null ? `Beats all ${r.stars.length - 1} rivals head-to-head.` :
    r.robin.length > 1 ? `Wins on ${r.robin.length === 2 ? "tied-group" : "full-field"} margin (${signed(r.robin.at(-1)[rr])}).` :
    `Wins ${points(r)[rr]} head-to-head contests.`;
  return [starNote, irvNote, robinNote];
}

function starText(x, short) {
  const { result: r, profile: { rows } } = x;
  const n = rows.length, [a, b] = r.finalists, [left, right, equal] = r.runoff;
  const voters = n - equal;
  const w = r.decisions[0].winner;
  const lines = [`STAR winner    ${letter(w)}    (${n} ballots)`, "Stars          " + values(r.stars)];
  for (const step of r.decisions[0].tiebreaks) lines.push("Tiebreak       " + named(step));
  lines.push(`Runoff         ${letter(a)} ${left}   ${letter(b)} ${right}   Equal Support ${equal}`);
  if (short) return lines.join("\n");

  const distribution = ids(r.stars).map(i => {
    const counts = [5, 4, 3, 2, 1, 0].map(s => rows.filter(row => row[i] === s).length);
    return "    " + letter(i) + "    " + counts.map(v => String(v).padStart(4)).join("") +
      "   |" + String(r.stars[i]).padStart(6) + (r.stars[i] / n).toFixed(2).padStart(8);
  });
  lines.push("", "[Score distribution · how many voters gave each star score]",
    "Candidate   5   4   3   2   1   0   | Total    Mean", ...distribution,
    "", "[Scoring round]", ...ids(r.stars).sort((i, j) => r.stars[j] - r.stars[i]).map(i =>
      `  ${letter(i)}   ${String(r.stars[i]).padStart(3)} stars${r.finalists.includes(i) ? "   advances" : ""}`));
  for (const step of r.decisions[0].tiebreaks) lines.push("  " + named(step));
  lines.push("", "[Automatic runoff]", `  ${n} ballots − ${equal} Equal Support = ${voters} preferences`,
    `  More than half requires ${Math.floor(voters / 2) + 1} preferences.`);
  for (const [id, votes] of [[a, left], [b, right]])
    lines.push(`  ${letter(id)}  ${votes} / ${voters} preferences (${pct(votes, voters)})   ${votes} / ${n} ballots (${pct(votes, n)})`);
  lines.push(`  ${letter(w)} wins.`);
  return lines.join("\n");
}

function rankedText(x) {
  const { result: r, profile: { rows } } = x;
  const n = rows.length, names = ids(r.stars), p = r.pairs;
  const lines = ["[Pairwise matrix · row against column]",
    "For / Equal Support / Against     * STAR finalist"];
  const marked = i => (r.finalists.includes(i) ? "*" : " ") + letter(i);
  lines.push("   " + names.map(i => marked(i).padStart(12)).join(""));
  for (const i of names) lines.push(marked(i) + " " + names.map(j => {
    const cell = i === j ? "—" : [p[i][j], n - p[i][j] - p[j][i], p[j][i]].join("/");
    return cell.padStart(12);
  }).join(""));
  lines.push("", "[Ranked Robin]", "  Candidate   Wins   Losses   Net margin");
  for (const i of names) {
    const margin = names.reduce((v, j) => v + p[i][j] - p[j][i], 0);
    const wins = points(r)[i];
    lines.push("      " + letter(i) + String(wins).padStart(10) +
      String(names.length - 1 - wins).padStart(9) + signed(margin).padStart(12));
  }
  for (const [i, margins] of r.robin.entries()) {
    if (i > 0) lines.push("  " + (i === 1 ? "Tied-group" : "Full-field") + " margin sums   " +
      values(margins.map(m => m === null ? null : signed(m))));
  }
  lines.push(r.condorcet === null ? "  No candidate beats every rival." :
    `  ${letter(r.condorcet)} beats every rival (Condorcet winner).`,
    `  ${letter(r.decisions[2].winner)} wins.`, "",
    "[RCV-IRV · instant runoff]", `  All ${n} rankings are complete. Majority ${Math.floor(n / 2) + 1}. Exhausted 0.`);
  r.rounds.forEach((round, k) => {
    lines.push(`  Round ${k + 1}   ${values(round)}`);
    const next = r.rounds[k + 1];
    if (!next) return;
    const out = names.find(i => round[i] !== null && next[i] === null);
    const gains = names.filter(i => next[i] !== null && next[i] > round[i])
      .map(i => letter(i) + " +" + (next[i] - round[i]));
    lines.push(`    Eliminate ${letter(out)}. Transfers   ${gains.join(", ") || "none"}.`);
  });
  lines.push(`  ${letter(r.decisions[1].winner)} wins.`);
  return lines.join("\n");
}

// The pinned Python engine is a separate recount. Never describe an
// independently formatted Rust trace as original Larry Hastings output.
export function checkHastings(text, r) {
  const winner = text.match(/\[STAR Voting: Winner[^\n]+\]\s+([A-Z])\s*$/)?.[1];
  const score = text.split("[STAR Voting: Scoring Round]")[1]?.split("[STAR Voting: Automatic Runoff Round]")[0];
  const runoff = text.split("[STAR Voting: Automatic Runoff Round]")[1];
  const has = (s, name, n) => new RegExp("^ +"+name+" +-- +"+n+"\\b", "m").test(s);
  return winner === letter(r.decisions[0].winner) &&
    r.stars.every((n, i) => has(score, letter(i), n)) &&
    r.finalists.every((id, i) => has(runoff, letter(id), r.runoff[i])) &&
    has(runoff, "Equal Support", r.runoff[2]);
}

export function report(x, format, url, hastings = "") {
  const { result: r, plan, profile: { rows } } = x;
  const sections = [title(x) + "\nSynthetic ballots · " + url];
  if (format === "brief" || format === "rounds")
    return [...sections, starText(x, format === "brief")].join("\n\n") + "\n";
  sections.push([0, 2, 1].map(i => METHODS[i].padEnd(14) + letter(r.decisions[i].winner) +
    "   " + winnerNotes(r)[i]).join("\n"));
  sections.push(["[Grouped ballots]", "Count × " + ids(r.stars).map(letter).join(",") + "    Ranking",
    ...grouped(rows).map(g => String(g.count).padStart(5) + " × " + g.row.join(",") + "    " + g.order)].join("\n"));
  sections.push(hastings || "[STAR · Election Search Rust count]\n" + starText(x, false), rankedText(x),
    "[STAR input · YAML]\n" + yaml(x).trimEnd(),
    "[Replay · strict scores, splitmix64-v1]\n" +
    "cargo run --release -- " + cliArgs(plan).join(" ") + " --trial " + x.trial + " --json");
  return sections.join("\n\n") + "\n";
}
