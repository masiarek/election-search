// Check that the browser simulator and the command-line client give identical results.
// Usage: node tools/check_wasm.mjs <simulator.wasm> <election-search binary>
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cliArgs, engine, simulate, simulateParallel, wilson } from "../web/engine.mjs";
import { rcvis, traceBallot } from "../web/irv.mjs";
import { pairCsv, letter, evidence, qualifies } from "../web/reports.mjs";
import { diagrams } from "../web/graphics.mjs";
import { captions } from "../web/replay.mjs";
import assert from "node:assert/strict";

const [wasmPath, binary] = process.argv.slice(2);
if (!wasmPath || !binary) throw new Error("usage: node tools/check_wasm.mjs <simulator.wasm> <election-search binary>");
const call = await engine(readFileSync(wasmPath));
// Keep the named Library card in sync with the 27-ballot example in the
// exhaustion guide. An unresolved count must never become a winner graphic.
{
  const dir = mkdtempSync(join(tmpdir(), "star-card-check-"));
  const input = join(dir, "case.yaml"), output = join(dir, "card.svg");
  function card(ballots) {
    writeFileSync(input, "voting_method: STAR\nnum_winners: 1\nballots: |-\n  " + ballots.join("\n  "));
    execFileSync(process.execPath, ["tools/star_card.mjs", input, output, binary], { stdio: "pipe" });
    return readFileSync(output, "utf8");
  }
  try {
    const picture = card(["Count:Left,Center,Right", "12:5,4,3  # Left first", "9:3,4,5", "6:4,5,3"]);
    assert.match(picture, /Total stars Left 111, Center 114, Right 99/);
    assert.match(picture, /Runoff Center 15, Left 12, equal support 0. Center wins/);
    assert.match(card(["A & B,C,D", "3 × 5,2,0", "0,4,1"]), /A &amp; B wins/);
    assert.throws(() => card(["A,B,C", "5,0,1", "0,5,1"]), /STAR is unresolved/);
    assert.throws(() => card(["A,B,C", "3,3,3"]), /STAR is unresolved/);
  } finally {
    rmSync(dir, { recursive: true });
  }
}
const cli = args => JSON.parse(execFileSync(binary, [...args, "--json"], { encoding: "utf8", maxBuffer: 1 << 26 }));
const base = { model: "strict-stars", candidates: 3, voters: 17, cutoff: 3, trials: 1000, seed: 42,
  pair: [0, 1], event: "reversal", examples: 0, no_tiebreaks: false };
const plans = [
  {},
  { event: "three-winners", voters: 9, trials: 2000 },
  { event: "three-winners", candidates: 4, no_tiebreaks: true },
  { event: "three-winners", model: "stars", voters: 5 },
  { event: "different", model: "seeded-stars", voters: 5 },
  { event: "different", model: "left-to-right", candidates: 7, voters: 5 },
  { event: "different", pair: [0, 1], candidates: 4 },
  { event: "different", pair: [0, 3], cutoff: 4, no_tiebreaks: true },
  { event: "condorcet-miss", pair: [0, 0], candidates: 5 },
  { event: "condorcet-miss", pair: [1, 0], voters: 101 },
  { event: "tie", model: "stars", voters: 18, pair: [0, 0] },
  { event: "majority-miss", pair: [4, 0] },
  { event: "removal", pair: [0, 0], candidates: 4, voters: 9 },
  { event: "upward", model: "rankings", pair: [1, 0] },
  { event: "downward", model: "rankings", pair: [1, 0] },
  { event: "different", model: "rankings", pair: [1, 2], voters: 9, seed: 7 },
  { event: "condorcet-miss", model: "spatial", pair: [1, 0], candidates: 8, voters: 101 },
  { event: "different", model: "spatial", pair: [0, 4], candidates: 10, voters: 17, seed: 9 },
  { event: "removal", model: "spatial", pair: [0, 0], candidates: 5, voters: 9 },
  { event: "condorcet-miss", model: "clustered", pair: [2, 0], candidates: 10, voters: 101 },
  { event: "different", model: "clustered", pair: [0, 1], candidates: 6, voters: 17, seed: 9 },
  { event: "reversal", model: "map", candidates: 4, voters: 21 },
];
for (const change of plans) {
  const plan = { ...base, ...change };
  let browser;
  for (browser of simulate(call, plan, 137));
  const report = cli([...cliArgs(plan), "--examples", "0"]);
  const label = cliArgs(plan).join(" ");
  assert.deepEqual([browser.hits, browser.eligible], [report.selected.hits, report.selected.eligible], label);
  assert.deepEqual(browser.reasons, report.reasons, label);
  const ci = wilson(browser.hits, browser.eligible);
  if (ci) ci.forEach((x, i) => assert.ok(Math.abs(100 * x - report.selected.wilson95[i]) < 1e-9, label));
  const changed = ["upward", "downward", "removal"].includes(plan.event);
  if (changed) assert.ok(browser.examples.length, label);
  if (browser.examples.length) {
    const trial = browser.examples[0];
    const shown = call({ op: "election", plan, trial });
    assert.equal(shown.verdict, "hit", label);
    const profile = cli([...cliArgs(plan), "--trial", String(trial)]);
    assert.deepEqual(shown.profile, profile, label);
    const dir = mkdtempSync(join(tmpdir(), "election-search-"));
    try {
      writeFileSync(join(dir, "profile.json"), JSON.stringify(profile));
      assert.deepEqual(shown.result, cli(["count", join(dir, "profile.json"), "--cutoff", String(plan.cutoff)]), label);
      if (changed) {
        // Stopping at the first hit makes it the CLI's only matching example.
        const [example] = cli([...cliArgs({ ...plan, trials: trial }), "--examples", "1"]).examples;
        assert.deepEqual(shown.change, example.change, label);
        assert.equal(shown.removed, example.removed, label);
        writeFileSync(join(dir, "changed.json"), JSON.stringify(example.change));
        assert.deepEqual(shown.after, cli(["count", join(dir, "changed.json"), "--cutoff", String(plan.cutoff)]), label);
      }
    } finally {
      rmSync(dir, { recursive: true });
    }
  }
}
// Web Workers: four engines answer in a scrambled order, as busy workers do. Every running
// total must still equal the one the single-thread path yields after the same chunk.
const module = await WebAssembly.compile(readFileSync(wasmPath));
let sent = 0;
const workers = await Promise.all([0, 1, 2, 3].map(async k => {
  const own = await engine(module);
  return request => new Promise((ok, no) => {
    sent++;
    setTimeout(() => {
      try { ok(own(request)); } catch (e) { no(e); }
    }, (request.start * 7 + k * 5) % 13);
  });
}));
const snapshots = async totals => {
  const seen = [];
  for await (const t of totals) seen.push(JSON.stringify(t));
  return seen;
};
for (const change of plans) {
  const plan = { ...base, ...change, examples: 3 };
  assert.deepEqual(await snapshots(simulateParallel(workers, plan, 37)), await snapshots(simulate(call, plan, 37)),
    "parallel " + JSON.stringify(change));
}
sent = 0;
await assert.rejects(snapshots(simulateParallel(workers, { ...base, candidates: 30 }, 50)), /invalid bounds/);
assert.equal(sent, workers.length, "do not dispatch more work after a worker rejects");
// A reader who changes the form stops the run: no new chunks go out after the first total.
sent = 0;
for await (const _ of simulateParallel(workers, base, 10)) break;
await new Promise(done => setTimeout(done, 100));
assert.ok(sent < 20, `${sent} of 100 chunks sent after stopping`);

const exact = call({ op: "exact", voters: 9 }), direct = cli(["exact", "--voters", "9", "--examples", "0"]);
for (const key of ["different", "both_decided", "different_plain", "both_plain"]) assert.equal(exact[key], direct[key], key);
assert.throws(() => call({ op: "trials", plan: { ...base, candidates: 30 }, start: 1, end: 1 }), /invalid bounds/);
console.log(`Browser simulator matched the command-line client on ${plans.length} plans, examples and the exact count; parallel workers matched every running total.`);

// Every finder preset must have a next hit, independent of how many pair
// hits have to be skipped for an unresolved third method.
const { comparisons, sizes, searchPlan, findNext, replay, report: printReport, yaml, grouped, checkHastings,
  pairModels, pairVoters, finderLink } =
  await import("../web/reports.mjs");
for (const [mode, methods] of Object.entries(comparisons)) {
  for (const size of sizes) {
    const plan = searchPlan(mode, size);
    let start = 1;
    for (let hit = 0; hit < 2; ++hit) {
      let x;
      for (const step of findNext(call, plan, start)) x = step.found;
      assert.ok(x && x.trial >= start, [mode, size, start].join("/"));
      const { rows } = x.profile, r = x.result;
      assert.equal(new Set(methods.map(i => r.decisions[i].winner)).size, methods.length);
      assert.ok(r.decisions.slice(0, 3).every(d => d.winner !== null && (!plan.no_tiebreaks || !d.tiebreaks.length)));
      assert.deepEqual(x, replay(call, plan, x.trial));
      assert.deepEqual(x.profile, cli([...cliArgs(plan), "--trial", String(x.trial)]));
      assert.equal(grouped(rows).reduce((n, g) => n + g.count, 0), plan.voters);
      assert.deepEqual(yaml(x).trim().split("\n").slice(5).map(s => s.trim().split(",").map(Number)), rows);
      const [a, b] = r.finalists;
      assert.equal(r.runoff[0], rows.filter(row => row[a] > row[b]).length);
      assert.equal(r.runoff[1], rows.filter(row => row[b] > row[a]).length);
      assert.equal(r.runoff[2], 0);
      const text = printReport(x, "full", "find.html");
      for (const section of ["Score distribution", "Pairwise matrix", "Ranked Robin", "RCV-IRV", "STAR input", "Replay"])
        assert.ok(text.includes("[" + section), section);
      assert.equal(text.split("Eliminate ").length, r.rounds.length);
      assert.ok(!printReport(x, "brief", "find.html").includes("Score distribution"));
      for (const output of [text, printReport(x, "rounds", "find.html")]) {
        assert.match(output, /\[Score distribution · [^\]]*star score\]/);
        assert.doesNotMatch(output, /\bratings?\b/i);
      }
      start = x.trial + 1;
    }
  }
}
const small = searchPlan("three", "3-5");
assert.equal(replay(call, small, 3), null);
assert.throws(() => replay(call, small, 0), /outside plan/);
const fixed = replay(call, small, 73);
assert.deepEqual(fixed.result.stars, [16, 15, 15]);
assert.match(printReport(fixed, "full", "find.html"), /Eliminate A\. Transfers +C \+1/);
const stored = readFileSync(new URL("../docs/counts/3-02330.txt", import.meta.url), "utf8");
const fixture = call({ op: "election", plan: { ...base, trials: 10000 }, trial: 2330 });
assert.ok(checkHastings(stored, fixture.result));
assert.ok(!checkHastings(stored, fixed.result));
console.log("Verified two successive matches for all 20 finder presets, reports and replay inputs.");

// Independently trace each ballot through the exported rounds. No aggregate
// differences are used here, so a transfer to the wrong candidate will fail.
function verifyRounds(x) {
  const data = rcvis(x);
  const rankings = x.profile.rankings ?? x.profile.rows.map(row =>
    row.map((_, i) => i).sort((a, b) => row[b] - row[a]));
  const live = new Set(rankings[0]);
  assert.equal(data.results.length, x.result.rounds.length);
  for (const [k, entry] of data.results.entries()) {
    const tally = Object.fromEntries([...live].map(i => [letter(i), 0]));
    const allocations = rankings.map(order => order.find(i => live.has(i)));
    for (const i of allocations) tally[letter(i)]++;
    assert.deepEqual(entry.tally, Object.fromEntries(Object.entries(tally).map(([l,v]) => [l, String(v)])));
    assert.equal(entry.round, k + 1);
    if (k + 1 === data.results.length) {
      const elected = letter(x.result.decisions[1].winner);
      assert(tally[elected] * 2 > rankings.length);
      assert.deepEqual(entry.tallyResults, [{ elected, transfers: {} }]);
    } else {
      const last = [...live].filter(i => tally[letter(i)] === Math.min(...Object.values(tally)));
      assert.equal(last.length, 1);
      live.delete(last[0]);
      const transfers = {};
      for (const [j, i] of allocations.entries()) {
        if (i !== last[0]) continue;
        const name = letter(rankings[j].find(c => live.has(c)));
        transfers[name] = String(Number(transfers[name] ?? 0) + 1);
      }
      assert.deepEqual(entry.tallyResults, [{ eliminated: letter(last[0]), transfers }]);
    }
  }
}
verifyRounds(fixed);
const skipping = replay(call, searchPlan("star-irv", "4-9"), 8, true);
verifyRounds(skipping);
assert.deepEqual(traceBallot(skipping, 6), {order: [2, 1, 0, 3],
  steps: [{to: 2, skipped: []}, {to: 2, skipped: []}, {to: 0, skipped: [1]}]});
function match(plan, start, back = false, limit = 100000) {
  for (const {found} of findNext(call, plan, start, { pairOnly: true, back, limit })) {
    if (found) return found;
  }
  return null;
}
let matched = 0, paused = 0;
for (const model of pairModels) {
  for (let candidates = 3; candidates <= (model === "strict-stars" ? 6 : 10); candidates++) {
    for (const voters of pairVoters) {
      const plan = searchPlan("star-irv", candidates + "-" + voters, model);
      if (model === "seeded-stars" && voters === 17 && candidates >= 8) {
        // Many tied last-place counts. Exercise a bounded unsuccessful search.
        assert.equal(match(plan, 1, false, 256), null);
        paused++;
        continue;
      }
      matched++;
      const x = match(plan, 1);
      assert.ok(x, [model, candidates, voters, "first"]);
      const y = match(plan, x.trial + 1);
      assert.ok(y, [model, candidates, voters, "second"]);
      assert.deepEqual(match(plan, y.trial - 1, true), x);
      for (const example of [x, y]) {
        const { result: r, profile, trial } = example;
        verifyRounds(example);
        const graphic = diagrams(example);
        const script = captions(example);
        assert.equal(script.length, 3 + r.rounds.length);
        for (const [i, drawing] of [graphic.star, graphic.irv].entries()) {
          assert.ok(drawing.includes(">" + letter(r.decisions[i].winner) + " wins</text>"));
          assert.doesNotMatch(drawing, /undefined|NaN|Infinity|(?:width|height)="-/);
          assert.ok(drawing.includes(`data-step="${i === 0 ? 2 : script.length - 1}"`));
        }
        const url = finderLink(plan, trial, r);
        assert.ok(url.startsWith("star-irv.html?"));
        assert.notEqual(r.decisions[0].winner, r.decisions[1].winner);
        assert.deepEqual(example, replay(call, plan, trial, true));
        assert.deepEqual(grouped(profile.rows, profile.rankings).reduce((a,b) => a+b.count,0), voters);
        if (example.check?.counts) assert.ok(example.check.counts.winners[r.decisions[1].winner] > 0);
        for (const format of ["full", "brief", "rounds"]) {
          const text = printReport(example, format, url);
          assert.ok(text.includes("STAR") && text.includes("RCV-IRV"));
          assert.doesNotMatch(text, /Ranked Robin|undefined|NaN|Infinity/);
          if (format !== "brief") assert.equal(text.split("Eliminate ").length, r.rounds.length);
        }
      }
    }
  }
}
const focused = searchPlan("star-irv", "3-5");
assert.equal(match(focused, 1).trial, 3);
assert.equal(match(focused, 4).trial, 5);
assert.equal(match(focused, 2, true), null);
assert.equal(replay(call, focused, 5), null);
assert.equal(match(focused, 181, true).trial, [...Array(181).keys()].map(i => i + 1)
  .filter(i => replay(call, focused, i, true)).at(-1));
const seeded = searchPlan("star-irv", "3-5", "seeded-stars");
// Independently compare the unmodified scores on each row. Include windows
// with more hits than WASM returns to exercise both directions of paging.
for (const plan of [focused, seeded, searchPlan("star-irv", "3-5", "left-to-right")]) {
  const end = 500, matches = [];
  for (let trial = 1; trial <= end; trial++) {
    const x = replay(call, plan, trial, true);
    if (x) matches.push(x);
  }
  for (const favor of ["star", "irv"]) for (const test of ["all", "pair", "stars", "schulze"]) {
    const filter = { favor, test };
    const expected = matches.filter(({ result, profile }) => {
      const winners = result.decisions.map(d => d.winner);
      const a = winners[Number(favor === "irv")], b = winners[Number(favor === "star")];
      const margin = j => profile.rows.reduce((n, row) => n + Math.sign(row[a] - row[j]), 0);
      if (test === "all") return profile.rows[0].every((_, j) => j === a || margin(j) > 0);
      if (test === "pair") return margin(b) > 0;
      if (test === "schulze") {
        // For three candidates every simple path is direct or goes through the third.
        // Count strict preferences from the stars, leaving equal scores tied.
        const ids = [0, 1, 2];
        const votes = (i, j) => profile.rows.filter(row => row[i] > row[j]).length;
        const edge = (i, j) => votes(i, j) > votes(j, i) ? votes(i, j) : 0;
        const strength = (i, j, k = 3 - i - j) =>
          Math.max(edge(i, j), Math.min(edge(i, k), edge(k, j)));
        const unbeaten = ids.filter(i => ids.every(j => i === j || strength(i, j) >= strength(j, i)));
        return unbeaten.length === 1 && unbeaten[0] === a;
      }
      return profile.rows.reduce((n, row) => n + row[a] - row[b], 0) > 0;
    }).map(x => x.trial);
    assert.deepEqual(matches.filter(x => qualifies(x, filter)).map(x => x.trial), expected);
    for (const back of [false, true]) {
      const seen = [];
      let start = back ? end : 1;
      while (start > 0 && start <= end) {
        const limit = back ? start : end - start + 1;
        const hit = [...findNext(call, plan, start, { filter, pairOnly: true, limit, back })].at(-1)?.found;
        if (!hit) break;
        seen.push(hit.trial);
        start = hit.trial + (back ? -1 : 1);
      }
      assert.deepEqual(back ? seen.reverse() : seen, expected);
    }
  }
}
assert.equal(replay(call, focused, 5, true, {favor: "irv", test: "all"}), null);
assert.ok(replay(call, focused, 5, true, {favor: "irv", test: "pair"}));
assert.ok(replay(call, focused, 45, true, {favor: "irv", test: "stars"}));
assert.equal(evidence(replay(call, seeded, 99, true)).all, -1);
console.log("Verified eight winner filters in both directions on 1,500 trials, including equal scores.");
const equal = replay(call, seeded, 16, true);
assert.match(printReport(equal, "full", "test"), /A beats B 2–1 in the runoff. Equal support on 2 of 5 ballots/);
assert.deepEqual(equal.check.counts, { winners: [3, 1, 0], unresolved: 0 });
assert.equal(grouped([[5,5,1], [5,5,1]], [[1,0,2],[0,1,2]]).length, 2);
const large = replay(call, searchPlan("star-irv", "26-5", "left-to-right"), 127, true);
const pairs = pairCsv(large).trim().split("\n").slice(1);
assert.equal(new Set(pairs.map(l => l.slice(0, 3))).size, 325);
assert.equal(pairs.length, 325);
assert.ok(pairs.includes("A,T,1,2,2,3,2"));
for (const line of pairs) {
  const [a,b,forA,same,forB,rankA,rankB] = line.split(",");
  assert.ok(a < b);
  assert.equal(+forA + +same + +forB, 5);
  assert.equal(+rankA + +rankB, 5);
}
assert.equal(printReport(large, "full", "test").split("—").length - 1, 26);
console.log(`Verified ${matched} STAR vs RCV-IRV settings, ${paused} bounded searches, round exports and 325 pair comparisons.`);
