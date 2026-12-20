// Recreate the two-method worked examples, or verify the saved independent
// STAR sections against the current Rust count without Python or a network.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { engine } from "../web/engine.mjs";
import { illustration } from "../web/graphics.mjs";
import { searchPlan, replay, pairParams, checkHastings, report, yaml } from "../web/reports.mjs";

const [python, path] = process.argv.slice(2);
const out = "docs/comparisons";
const call = await engine(readFileSync("docs/simulator.wasm"));
const label = "[Larry Hastings’s STAR engine · STAR Voting Library f6e6993]";
const cases = [
  ["strict-stars", 5, [11], 11], ["strict-stars", 6, [2202]], ["strict-stars", 6, [1517], 17],
  ["seeded-stars", 8, [1372]], ["left-to-right", 9, [1695]],
  ["strict-stars", 3, [1274], 11],
  ["strict-stars", 3, [3, 5, 8, 45, 182]], ["seeded-stars", 3, [16, 99, 116]],
  ["left-to-right", 3, [6]], ["left-to-right", 7, [9]], ["left-to-right", 10, [37]],
  ["left-to-right", 26, [127]], ["strict-stars", 4, [8], 9],
];
if (python) {
  const worker = readFileSync("web/hastings.js", "utf8");
  for (const name of ["starvote/__init__.py", "starvote_larry_hastings.py"]) {
    const hash = createHash("sha256").update(readFileSync(join(path, name))).digest("hex");
    assert.ok(worker.includes(`"${name}": "${hash}"`), "Expected the same source as the browser recount");
  }
  mkdirSync(out, { recursive: true });
}
function recount(x) {
  const tmp = mkdtempSync(join(tmpdir(), "star-irv-"));
  try {
    mkdirSync(join(tmp, "cases"));
    const input = join(tmp, "cases/trial.yaml");
    writeFileSync(input, yaml(x));
    execFileSync(python, ["-B", resolve(path, "starvote_larry_hastings.py"), input]);
    const text = readFileSync(join(tmp, "cases/cases_tabulated/trial_tabulated.txt"), "utf8");
    const start = text.indexOf("--- STAR Voting Method (single winner) ---");
    assert.ok(start > 0);
    return text.slice(start).trim().replace(/[ \t]+$/gm, "");
  } finally {
    rmSync(tmp, { recursive: true });
  }
}
for (const [model, candidates, trials, voters = 5] of cases) {
  for (const trial of trials) {
    const plan = searchPlan("star-irv", candidates + "-" + voters, model);
    const x = replay(call, plan, trial, true);
    const link = "https://masiarek.github.io/election-search/" +
      (candidates === 26 ? "reporting.html#large-fields" : "star-irv.html?" + pairParams(plan, trial));
    const file = `${out}/${model}-${candidates}-${voters}-${trial}_tabulated.txt`;
    const saved = python ? "" : readFileSync(file, "utf8");
    const independent = python ? recount(x) : saved.split(label + "\n")[1]?.split("\n\n[Pairwise matrix ·")[0];
    assert.ok(independent && checkHastings(independent, x.result), file);
    const text = report(x, "full", link, label + "\n" + independent);
    if (python) writeFileSync(file, text);
    else assert.equal(text, saved, file);
    const image = file.replace("_tabulated.txt", ".svg");
    if (python) writeFileSync(image, illustration(x));
    else assert.equal(illustration(x), readFileSync(image, "utf8"), image);
  }
}
console.log(`Verified ${cases.reduce((n, c) => n + c[2].length, 0)} full tabulations and illustrations against the Rust counts.`);
