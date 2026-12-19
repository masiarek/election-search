// Check that the browser simulator and the command-line client give identical results.
// Usage: node tools/check_wasm.mjs <simulator.wasm> <election-search binary>
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cliArgs, engine, simulate, simulateParallel, wilson } from "../web/engine.mjs";
import assert from "node:assert/strict";

const [wasmPath, binary] = process.argv.slice(2);
if (!wasmPath || !binary) throw new Error("usage: node tools/check_wasm.mjs <simulator.wasm> <election-search binary>");
const call = await engine(readFileSync(wasmPath));
const cli = args => JSON.parse(execFileSync(binary, [...args, "--json"], { encoding: "utf8", maxBuffer: 1 << 26 }));
const base = { model: "strict-stars", candidates: 3, voters: 17, cutoff: 3, trials: 1000, seed: 42,
  pair: [0, 1], event: "reversal", examples: 0, no_tiebreaks: false };
const plans = [
  {},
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
await assert.rejects(snapshots(simulateParallel(workers, { ...base, candidates: 30 }, 50)), /invalid bounds/);
// A reader who changes the form stops the run: no new chunks go out after the first total.
sent = 0;
for await (const _ of simulateParallel(workers, base, 10)) break;
await new Promise(done => setTimeout(done, 100));
assert.ok(sent < 20, `${sent} of 100 chunks sent after stopping`);

const exact = call({ op: "exact", voters: 9 }), direct = cli(["exact", "--voters", "9", "--examples", "0"]);
for (const key of ["different", "both_decided", "different_plain", "both_plain"]) assert.equal(exact[key], direct[key], key);
assert.throws(() => call({ op: "trials", plan: { ...base, candidates: 30 }, start: 1, end: 1 }), /invalid bounds/);
console.log(`Browser simulator matched the command-line client on ${plans.length} plans, examples and the exact count; parallel workers matched every running total.`);
