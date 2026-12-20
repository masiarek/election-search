// Search and display a common, fully specified score profile. Only Rust
// chooses the finalists, breaks ties, eliminates candidates or picks winners.
import { cliArgs, METHODS } from "./engine.mjs";
import { schulze } from "./schulze.mjs";

export const comparisons = {
  three: [0, 1, 2], "star-rr": [0, 2], "star-irv": [0, 1], "rr-irv": [2, 1],
};
export const sizes = ["3-5", "3-9", "3-17", "4-11", "4-17"];
export const pairModels = ["strict-stars", "left-to-right", "seeded-stars", "spatial"];
/** Models whose rankings follow each voter's distance to the candidates. */
export const distanceModels = {
  spatial: "Voters on a line", clustered: "Voters in groups on a map", map: "Voters in one group on a map",
};
export const pairVoters = [3, 5, 7, 9, 11, 17, 101];
export function searchPlan(mode, size, model = "strict-stars") {
  const [candidates, voters] = size.split("-").map(Number);
  return { model, candidates, voters, seed: 42, trials: 10000000,
    cutoff: 3, examples: 0, pair: comparisons[mode].slice(0, 2),
    event: mode === "three" ? "three-winners" : "different",
    no_tiebreaks: mode === "three" && candidates === 4 };
}

export function pairParams({ candidates, voters, model }, trial) {
  const query = new URLSearchParams({ candidates, voters });
  if (model !== "strict-stars") query.set("model", model);
  query.set("trial", trial);
  return query;
}

// An existing simulator example can open directly in the finder when
// that exact trial is available under the finder's model and filters.
export function finderLink(plan, trial, r) {
  const size = plan.candidates + "-" + plan.voters;
  if (plan.seed === 42 && plan.event === "different" && plan.pair.includes(0) && plan.pair.includes(1) &&
      pairModels.includes(plan.model) && plan.candidates >= 3 && plan.candidates <= 10 && pairVoters.includes(plan.voters) &&
      r.decisions.slice(0, 2).every(d => d.winner !== null) && r.decisions[0].winner !== r.decisions[1].winner)
    return "star-irv.html?" + pairParams(plan, trial) + "#tabulation";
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

// Evidence about the two winners comes from the original marks. In
// particular, a preference inserted to make a ranking cannot win this test.
export function evidence(x) {
  const { stars, decisions } = x.result, [s, i] = decisions.map(d => d.winner);
  const p = scorePairs(x);
  const all = p.findIndex((row, a) => row.every((v, b) => b === a || v > p[b][a]));
  return { s, i, all, forStar: p[s][i], forIrv: p[i][s], equal: x.profile.rows.length - p[s][i] - p[i][s],
    stars: Math.sign(stars[s] - stars[i]), pair: Math.sign(p[s][i] - p[i][s]) };
}

export function qualifies(x, filter) {
  if (!filter || filter.favor === "any") return true;
  const e = evidence(x), star = filter.favor === "star";
  if (filter.test === "all") return e.all === (star ? e.s : e.i);
  if (filter.test === "schulze") {
    const { winners } = schulze(scorePairs(x));
    return winners.length === 1 && winners[0] === (star ? e.s : e.i);
  }
  return e[filter.test] === (star ? 1 : -1);
}

export function replay(call, plan, trial, pairOnly = false, filter) {
  const x = call({ op: "election", plan, trial });
  if (x.verdict !== "hit" || (!pairOnly && x.result.decisions.slice(0, 3).some(d => d.winner === null))) return null;
  if (!qualifies(x, filter)) return null;
  let check = null;
  if (plan.model in distanceModels) check = { spatial: true, label: distanceModels[plan.model] };
  else if (x.profile.rankings) {
    check = call({ op: "completions", plan, trial });
    // Keep the scores and trial fixed even if changing the order makes
    // the two methods agree or makes the elimination undecidable.
    const other = plan.model === "left-to-right" ? "seeded-stars" : "left-to-right";
    check.alternative = call({ op: "election", plan: { ...plan, model: other }, trial }).result.decisions[1].winner;
  }
  return { ...x, plan, trial, pairOnly, check };
}

// The WASM range returns the first three hits and the last one. Resume
// beside the last inspected hit whenever there may be unexamined matches.
export function* findNext(call, plan, start, { limit = 100000, pairOnly = false, back = false, filter } = {}) {
  const last = back ? Math.max(1, start - limit + 1) : Math.min(start + limit - 1, plan.trials);
  const span = filter && filter.favor !== "any" ? 31 : 255;
  while (back ? start >= last : start <= last) {
    const low = back ? Math.max(start - span, last) : start;
    const end = back ? start : Math.min(start + span, last);
    const r = call({ op: "trials", plan, start: low, end });
    const more = r.hits > r.examples.length;
    const trials = back ? (more ? [r.last_hit] : r.examples.reverse()) : r.examples;
    for (const trial of trials) {
      const x = replay(call, plan, trial, pairOnly, filter);
      if (x) { yield { found: x }; return; }
    }
    start = back ? (more ? r.last_hit : low) - 1 : (more ? r.examples.at(-1) : end) + 1;
    yield { next: start };
  }
}

export const letter = i => String.fromCharCode(65 + i);
const ids = rows => rows.map((_, i) => i);
const named = s => s.replace(/(?<!= )\[(\d+(?:, \d+)*)\]/g,
  (_, group) => group.split(", ").map(i => letter(Number(i))).join(", "));
const values = row => row.flatMap((v, i) => v === null ? [] : [letter(i) + " " + v]).join("   ");
const pct = (v, n) => n ? (100 * v / n).toFixed(1) + "%" : "no preferences";
const signed = v => v > 0 ? "+" + v : String(v);
const points = r => r.robin[0].map(w => w / 2);
const title = x => `Election Search · ${x.profile.candidates} candidates · ${x.profile.rows.length} voters · trial ${x.trial}`;

export function ballotOrder(row, ranking) {
  return ranking ?? ids(row).sort((a, b) => row[b] - row[a]);
}
export function grouped(rows, rankings) {
  const groups = new Map();
  for (const [i, row] of rows.entries()) {
    const rank = ballotOrder(row, rankings?.[i]);
    const key = row.join(",") + "/" + rank.join(",");
    if (!groups.has(key)) groups.set(key, { count: 0, row, order: rank.map(letter).join(" > "),
      tied: row.length !== new Set(row).size });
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
  const [yes, no] = a === star ? r.runoff : [r.runoff[1], r.runoff[0]];
  const starNote = (yes === no ? `The runoff tied ${yes}–${no}. ${letter(star)} wins the tiebreak.` :
    `${letter(star)} beats ${letter(rival)} ${yes}–${no} in the runoff.`) +
    (r.runoff[2] ? ` Equal support on ${r.runoff[2]} of ${yes + no + r.runoff[2]} ballots.` : "") +
    (r.decisions[0].tiebreaks.some(t => t.startsWith("Scoring")) ? " A tiebreak selected a finalist." : "");
  const irvNote = `${final[irv]} of ${final.reduce((s, v) => s + (v ?? 0), 0)} votes in round ${r.rounds.length}.`;
  const robinNote = rr === null ? "Unresolved." : r.condorcet !== null ? `Beats all ${r.stars.length - 1} rivals head-to-head.` :
    r.robin.length > 1 ? `Wins on ${r.robin.length === 2 ? "tied-group" : "full-field"} margin (${signed(r.robin.at(-1)[rr])}).` :
    `Wins ${points(r)[rr]} head-to-head contests.`;
  return [starNote, irvNote, robinNote];
}

// With a supplied strict ranking Rust's r.pairs uses those rankings. STAR
// always reads the original scores, including equal support.
export function scorePairs(x) {
  const { result: r, profile: p } = x;
  return p.rankings ? ids(r.stars).map(i => ids(r.stars).map(j =>
    p.rows.filter(row => row[i] > row[j]).length)) : r.pairs;
}

// Emit each unordered pair once. Both sets of counts refer to the same voters.
export function pairCsv(x) {
  const p = scorePairs(x), r = x.result.pairs;
  const lines = ["first,second,score_first,equal_stars,score_second,rank_first,rank_second"];
  for (let i = 0; i < p.length; i++) {
    for (let j = i + 1; j < p.length; j++) {
      lines.push([letter(i), letter(j), p[i][j], x.plan.voters - p[i][j] - p[j][i],
        p[j][i], r[i][j], r[j][i]].join(","));
    }
  }
  return lines.join("\n") + "\n";
}

// The Library's winning-votes rule, applied before and after ordering equal scores.
export function schulzeCheck(x, full = false) {
  function explain(votes, basis) {
    const { winners, paths } = schulze(votes);
    const result = winners.length === 1 ? "elects " + letter(winners[0]) :
      "ties " + winners.map(letter).join(", ");
    const lines = [`Schulze on ${basis} ${result}.`];
    if (full) {
      const cw = votes.findIndex((row, i) => row.every((v, j) => i === j || v > votes[j][i]));
      if (cw !== -1) lines.push(`${letter(cw)} beats every rival directly.`);
      else {
        lines.push("No direct Condorcet winner. Strongest path, row to column (winning votes).",
          "    " + paths.map((_, j) => letter(j).padStart(4)).join(""));
        for (const [i, row] of paths.entries()) lines.push(letter(i).padEnd(4) +
          row.map((v, j) => String(i === j ? "·" : v).padStart(4)).join(""));
      }
    }
    return lines.join("\n");
  }
  const counts = [explain(scorePairs(x), "original scores")];
  if (x.profile.rankings) counts.push(explain(x.result.pairs, x.check?.spatial ? "distance rankings" : "completed rankings"));
  return counts.join(full ? "\n\n" : " ");
}

export function comparison(x) {
  const { s, i, forStar, forIrv, equal, all, stars, pair } = evidence(x);
  const totals = x.result.stars;
  const name = sign => sign > 0 ? `${letter(s)} (STAR)` : `${letter(i)} (RCV-IRV)`;
  const direct = pair ? `${name(pair)} beats ${name(-pair)} ${Math.max(forStar, forIrv)}–${Math.min(forStar, forIrv)} head-to-head` :
    `${name(1)} and ${name(-1)} tie ${forStar}–${forIrv} head-to-head`;
  const points = stars ? `${letter(stars > 0 ? s : i)} has more stars, ${Math.max(totals[s], totals[i])} to ${Math.min(totals[s], totals[i])}.` :
    `Both winners have ${totals[s]} stars.`;
  const field = all < 0 ? "No one beats every rival." : `${letter(all)} beats every rival.`;
  return direct + (equal ? ` with ${equal} equal-support ${equal === 1 ? "ballot" : "ballots"}` : "") +
    `. ${field} ${points}` + (x.profile.rankings ? " These tests use the original scores." : "");
}

export function sensitivity(x) {
  if (!x.check) return "";
  if (x.check.spatial) return (x.check.label || "Voters on a line") + ". RCV-IRV ranks by distance before rounding. STAR uses rounded scores. Equal stars can hide a real difference in distance.";
  const { counts, limit } = x.check;
  const n = x.profile.rows.filter(row => new Set(row).size < row.length).length;
  if (!n) return "All scores on each ballot are distinct. No order had to be added.";
  const left = x.plan.model === "left-to-right";
  const rule = left ? "Left to right puts earlier columns first within each tie." :
    `Seed ${x.plan.seed} fixes the order inside each voter’s ties.`;
  const intro = `${n} ${n === 1 ? "ballot has" : "ballots have"} equal stars. ${rule} STAR keeps equal scores.`;
  const alt = x.check.alternative;
  const other = `With ${left ? "the seeded order" : "left-to-right ordering"} on these same ballots, RCV-IRV ` +
    (alt === null ? "stops at a tie." : `elects ${letter(alt)}.`);
  if (!counts) return `${intro} ${other} More than ${limit.toLocaleString("en-US")} combinations, so only these two rules were tested.`;
  const { winners, unresolved } = counts;
  const total = winners.reduce((n, w) => n + w, unresolved);
  const cases = winners.flatMap((n, i) => n ? [`${letter(i)} wins ${n} of ${total}`] : []);
  const verdict = cases.length > 1 ? "The RCV-IRV winner depends on the assumed order." :
    unresolved ? "Some orders leave RCV-IRV undecided." : "Every order gives the same RCV-IRV winner.";
  if (unresolved) cases.push(`${unresolved} of ${total} undecided`);
  return `${intro} ${other} ${verdict} ${cases.join(" · ")}.`;
}

function starText(x, short) {
  const { result: r, profile: { rows } } = x;
  const n = rows.length, [a, b] = r.finalists, [left, right, equal] = r.runoff;
  const voters = n - equal;
  const w = r.decisions[0].winner;
  const lines = [`STAR winner    ${letter(w)}    (${n} ballots)`, "Stars          " + values(r.stars)];
  if (short) for (const step of r.decisions[0].tiebreaks) lines.push("Tiebreak       " + named(step));
  lines.push(`Runoff         ${letter(a)} ${left}   ${letter(b)} ${right}   Equal Support ${equal}`);
  if (short) return lines.join("\n");

  const distribution = ids(r.stars).map(i => {
    const counts = [5, 4, 3, 2, 1, 0].map(s => rows.filter(row => row[i] === s).length);
    return letter(i).padEnd(9) + counts.map(v => String(v).padStart(3)).join("") +
      " |" + String(r.stars[i]).padStart(6) + (r.stars[i] / n).toFixed(2).padStart(7);
  });
  lines.push("", "[Score distribution · how many voters gave each star score]",
    "Candidate  5  4  3  2  1  0 | Total   Mean", ...distribution,
    "", "[Scoring round]", ...ids(r.stars).sort((i, j) => r.stars[j] - r.stars[i]).map(i =>
      `  ${letter(i)}   ${String(r.stars[i]).padStart(3)} stars${r.finalists.includes(i) ? "   advances" : ""}`));
  for (const step of r.decisions[0].tiebreaks) if (step.startsWith("Scoring")) lines.push("  " + named(step));
  lines.push("", "[Automatic runoff]", `  ${n} ballots − ${equal} Equal Support = ${voters} preferences`,
    voters ? `  More than half requires ${Math.floor(voters / 2) + 1} preferences.` : "  Neither finalist received a preference.");
  for (const [id, votes] of [[a, left], [b, right]])
    lines.push(`  ${letter(id)}  ${votes} / ${voters} preferences (${pct(votes, voters)})   ${votes} / ${n} ballots (${pct(votes, n)})`);
  for (const step of r.decisions[0].tiebreaks) if (step.startsWith("Automatic")) lines.push("  " + named(step));
  lines.push(`  ${letter(w)} wins.`);
  return lines.join("\n");
}

function matrixText(x) {
  const { result: r, profile: { rows } } = x;
  const n = rows.length, names = ids(r.stars), p = scorePairs(x);
  const lines = ["[Pairwise matrix · original scores, row against column]",
    "For / Equal Support / Against     * STAR finalist"];
  const marked = i => (r.finalists.includes(i) ? "*" : " ") + letter(i);
  for (let start = 0; start < names.length; start += 4) {
    const columns = names.slice(start, start + 4);
    if (start) lines.push("");
    lines.push("   " + columns.map(i => marked(i).padStart(9)).join(""));
    for (const i of names) lines.push(marked(i) + " " + columns.map(j => {
      const cell = i === j ? "—" : [p[i][j], n - p[i][j] - p[j][i], p[j][i]].join("/");
      return cell.padStart(9);
    }).join(""));
  }
  return lines.join("\n");
}

function robinText(r) {
  const names = ids(r.stars), p = r.pairs;
  const lines = ["[Ranked Robin]", "  Candidate   Wins   Losses   Net margin"];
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
    `  ${letter(r.decisions[2].winner)} wins.`);
  return lines.join("\n");
}

// Finder inputs have complete rankings. Rust eliminates exactly one
// candidate per step, so each continuing candidate's gain has one source.
export function irvRounds({ result: r, profile }) {
  const names = ids(r.stars);
  return r.rounds.map((round, k) => {
    const next = r.rounds[k + 1];
    const live = names.filter(i => round[i] !== null);
    const active = live.reduce((sum, i) => sum + round[i], 0);
    const removed = next ? live.filter(i => next[i] === null) : [];
    const transfers = next ? live.filter(i => next[i] !== null && next[i] !== round[i])
      .map(i => [i, next[i] - round[i]]) : [];
    if (active !== profile.rows.length || (next && (removed.length !== 1 ||
        transfers.some(([, v]) => v < 0) ||
        transfers.reduce((sum, [, v]) => sum + v, 0) !== round[removed[0]])))
      throw Error("Cannot reconcile RCV-IRV transfers with the complete rankings.");
    return { round, live, active, out: removed[0], transfers };
  });
}

function irvText(x) {
  const r = x.result, n = x.profile.rows.length;
  const lines = ["[RCV-IRV · instant runoff · Election Search Rust count]",
    `  All ${n} rankings are complete. Majority ${Math.floor(n / 2) + 1}. Exhausted 0.`];
  irvRounds(x).forEach(({round, out, transfers}, k) => {
    lines.push(`  Round ${k + 1}   ${values(round)}`);
    if (out === undefined) return;
    const gains = transfers.map(([i, votes]) => letter(i) + " +" + votes);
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
  const { result: r, plan, profile: { rows, rankings } } = x;
  const sections = [title(x) + "\nSynthetic ballots · " + url];
  if (x.check) sections.push(sensitivity(x));
  if (format === "brief" || format === "rounds") {
    sections.push(starText(x, format === "brief"));
    if (x.pairOnly) sections.push(format === "rounds" ? irvText(x) :
      `RCV-IRV winner ${letter(r.decisions[1].winner)}    ${winnerNotes(r)[1]}`);
    return sections.join("\n\n") + "\n";
  }
  sections.push((x.pairOnly ? [0, 1] : [0, 2, 1]).map(i => METHODS[i].padEnd(14) + letter(r.decisions[i].winner) +
    "   " + winnerNotes(r)[i]).join("\n"));
  if (x.pairOnly) sections.push(comparison(x));
  const wide = r.stars.length > 5;
  const heading = "Count × " + ids(r.stars).map(letter).join(",") + (wide ? "\n        RCV-IRV ranking below each row" : "    Ranking");
  sections.push(["[Grouped ballots]", heading,
    ...grouped(rows, rankings).map(g => String(g.count).padStart(5) + " × " + g.row.join(",") +
      (wide ? "\n        " + g.order.replaceAll(" > ", ">") : "    " + g.order) +
      (g.tied ? (plan.model === "spatial" ? "  (ranked by distance)" : "  (assumed order within ties)") : ""))].join("\n"));
  sections.push(hastings || "[STAR · Election Search Rust count]\n" + starText(x, false), matrixText(x));
  if (x.pairOnly) sections.push("[Schulze cross-check · winning votes]\n" + schulzeCheck(x, true));
  else sections.push(robinText(r));
  sections.push(irvText(x),
    "[STAR input · YAML]\n" + yaml(x).trimEnd(),
    "[Replay · " + plan.model + ", splitmix64-v1]\n" +
    "cargo run --release -- " + cliArgs(plan).join(" ") + " --trial " + x.trial + " --json");
  return sections.join("\n\n") + "\n";
}
