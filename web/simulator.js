// Small simulations in the browser. Every count runs the Rust library compiled to
// WebAssembly; this file only reads the form, adds up chunk totals and draws them.
import { METHODS, cliArgs, engine, methodsUsed, simulate, simulateParallel, wilson } from "./engine.mjs";
import { finderLink } from "./reports.mjs";

const el = id => document.getElementById(id);
const form = el("sim-form"), status = el("sim-status");
const fields = ["event", "a", "b", "model", "candidates", "voters", "trials", "seed", "cutoff"];
const input = Object.fromEntries(fields.map(f => [f, el("sim-" + f)]));
const plainBox = el("sim-plain");
const letter = i => String.fromCharCode(65 + i);
const num = x => x.toLocaleString("en-US");
const pct = (x, digits = 2) => (100 * x).toFixed(digits) + "%";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// The library names candidates by ID, as in "tied [0, 2]". Show letters, but keep
// the measured values after "=" in a tiebreak trace such as "[0, 1] = [12, 12]".
const named = s => esc(s).replace(/(?<!= )\[(\d+(?:, \d+)*)\]/g, (_, ids) => ids.split(", ").map(i => letter(Number(i))).join(" and "));
const QUESTION = {
  "three-winners": () => "STAR, Ranked Robin and RCV-IRV elected three different winners",
  reversal: () => "STAR’s runoff overturned the star leader",
  "condorcet-miss": ([a]) => METHODS[a] + " missed the Condorcet winner",
  different: ([a, b]) => METHODS[a] + " and " + METHODS[b] + " elected different winners",
  tie: ([a]) => METHODS[a] + " needed a tiebreak",
  "majority-miss": ([a]) => METHODS[a] + " missed a first-choice majority",
  removal: ([a]) => "Dropping one losing candidate changed the " + METHODS[a] + " winner",
  upward: () => "Ranking the RCV-IRV winner higher made them lose",
  downward: () => "Ranking a loser lower made them win RCV-IRV",
};
const PROMPT = {
  "three-winners": "Among elections where all three methods decide, how often does each pick a different candidate? With three candidates and distinct scores, keep tiebreaks on to see majority cycles.",
  reversal: "How often does STAR elect someone other than the candidate with the most stars? We need a unique score leader and a decisive runoff.",
  "condorcet-miss": "When one candidate beats every rival head-to-head, how often does someone else win?",
  different: "Among elections where both methods pick a winner, how often do they disagree?",
  tie: "How often does the method reach a tiebreak? This includes ties that still need a draw.",
  "majority-miss": "When more than half of voters put one candidate first, how often does someone else win?",
  removal: "Can removing a loser change the winner? We keep the other marks fixed and require both wins to be free of tiebreaks.",
  upward: "Can moving the RCV-IRV winner up on some ballots make that candidate lose? The other candidates keep their relative order.",
  downward: "Can moving a losing candidate down on some ballots make them win RCV-IRV? The other candidates keep their relative order.",
};
let call, pool = null, token = 0, runs = [], setupKey = "", displayedPlan;
const exactCache = new Map();

for (const select of [input.a, input.b]) select.innerHTML = METHODS.map((m, i) => `<option value="${i}">${m}</option>`).join("");
input.b.value = "1";

/** Keep the form to combinations the library accepts. */
function sync() {
  const event = input.event.value;
  const monotonicity = event === "upward" || event === "downward";
  const needsStars = event === "reversal" || event === "three-winners";
  el("sim-question").textContent = PROMPT[event];
  if (monotonicity) {
    input.model.value = "rankings";
    input.candidates.value = "3";
  } else if (needsStars && input.model.value === "rankings") {
    input.model.value = "strict-stars";
  }
  const ranks = input.model.value === "rankings";
  input.model.disabled = input.candidates.disabled = monotonicity;
  input.model.querySelector('[value="rankings"]').disabled = needsStars;
  input.cutoff.closest("label").hidden = ranks;
  plainBox.closest("label").hidden = monotonicity || event === "tie" || event === "removal";
  for (const select of [input.a, input.b]) {
    for (const o of select.options) o.disabled = ranks && (o.value === "0" || o.value === "3");
    if (select.selectedOptions[0].disabled) select.value = select === input.a ? "1" : "2";
  }
  if (input.a.value === input.b.value) input.b.value = [...input.b.options].find(o => !o.disabled && o.value !== input.a.value).value;
  el("sim-a-label").hidden = needsStars || monotonicity;
  el("sim-b-label").hidden = event !== "different";
  // Six distinct scores fit at most six candidates.
  if (!monotonicity && input.model.value === "strict-stars" && Number(input.candidates.value) > 6)
    input.model.value = "left-to-right";
  input.model.querySelector('[value="strict-stars"]').disabled = Number(input.candidates.value) > 6;
  const most = monotonicity ? 3 : 10;
  for (const o of input.candidates.options) o.disabled = Number(o.value) > most;
  if (Number(input.candidates.value) > most) input.candidates.value = String(most);
}

function readPlan() {
  const whole = (x, lo, hi) => Number.isSafeInteger(x) && x >= lo && x <= hi;
  const voters = Number(input.voters.value), seed = Number(input.seed.value);
  if (!whole(voters, 2, 1001)) throw new Error("Choose 2 to 1,001 voters here. The Rust client accepts up to 100,000.");
  if (!input.seed.value || !whole(seed, 0, Number.MAX_SAFE_INTEGER)) throw new Error("Choose a whole-number seed from 0 to 9,007,199,254,740,991.");
  return {
    model: input.model.value, candidates: Number(input.candidates.value), voters, cutoff: Number(input.cutoff.value),
    trials: Number(input.trials.value), seed, pair: [Number(input.a.value), Number(input.b.value)],
    event: input.event.value, examples: 0, no_tiebreaks: !plainBox.closest("label").hidden && plainBox.checked,
  };
}

/** The exact RCV-IRV / Ranked Robin rate, when this plan matches the exact model (uniform rankings). */
function exactRate(plan) {
  const pair = [...plan.pair].sort().join();
  const uniform = plan.model === "rankings" || plan.model === "strict-stars";
  if (plan.event !== "different" || pair !== "1,2" || plan.candidates !== 3 || !uniform || plan.voters > 24) return null;
  if (!exactCache.has(plan.voters)) exactCache.set(plan.voters, call({ op: "exact", voters: plan.voters }));
  const t = exactCache.get(plan.voters);
  return plan.no_tiebreaks ? t.different_plain / t.both_plain : t.different / t.both_decided;
}

function answer(total, exact, timing = "") {
  const p = total.plan, ci = wilson(total.hits, total.eligible);
  const left = Object.entries(total.reasons).map(([why, n]) => num(n) + " " + esc(why)).join(" · ");
  const share = total.eligible ? pct(total.hits / total.eligible) : "No eligible elections";
  el("sim-answer").innerHTML = `<h3>${QUESTION[p.event](methodsUsed(p))}</h3>
    <div><strong>${share}</strong> <b>${num(total.hits)} of ${num(total.eligible)} eligible elections</b></div>
    <p>${ci ? "95% interval " + pct(ci[0]) + " to " + pct(ci[1]) + ". " : ""}Counted ${num(total.done)} of ${num(p.trials)} elections` +
    ` with ${p.candidates} candidates and ${num(p.voters)} voters, seed ${p.seed}.</p>` +
    (left ? `<p>Excluded from this rate · ${left}.</p>` : "") +
    (p.model === "stars" && methodsUsed(p).some(i => i === 1 || i === 4) ?
      "<p>Without separate rankings, RCV-IRV needs distinct scores and Plurality needs one clear favorite per ballot. Try a <a href='star-irv.html#equal-stars'>seeded ranking</a> to model the missing order.</p>" : "") +
    (p.model === "left-to-right" ?
      "<p>STAR keeps equal scores. The ranked counts and first choices use <a href='tied-scores.html'>left-to-right order inside ties</a>. This favors earlier columns. Distinct scores require six or fewer candidates.</p>" : "") +
    (p.model === "seeded-stars" ?
      "<p>STAR keeps equal scores. The ranked counts and first choices use a <a href='star-irv.html#equal-stars'>reproducible simulated order</a> inside each voter’s ties. This assumption can change the result.</p>" : "") +
    (p.model === "clustered" || p.model === "map" ?
      `<p>Voters ${p.model === "map" ? "form one group" : "form groups"} on a two-issue map and rank candidates by distance. Stars follow distance, so nearby candidates can round to equal stars. <a href='models.html'>How the voter models differ</a>.</p>` : "") +
    (exact === null ? "" : `<p>The exact rate for this model is <b>${pct(exact)}</b>. ` +
      (!ci ? "" : exact >= ci[0] && exact <= ci[1] ? "It lies inside the interval." : "It lies outside the interval.") + "</p>") +
    (timing ? `<p class="key">${timing}</p>` : "");
}

function chart(points, trials, exact) {
  const W = 640, H = 220, L = 73, R = 12, T = 24, B = 36;
  const bands = points.map(([done, hits, n]) => [done, n ? hits / n : null, wilson(hits, n)]).filter(d => d[2]);
  el("sim-figure").hidden = !bands.length;
  if (!bands.length) return;
  const top = Math.max(0.01, exact || 0, ...bands.map(d => d[2][1])) * 1.1;
  const ymax = Math.min(1, Math.ceil(top * 20) / 20 || 0.05);
  const x = d => L + (W - L - R) * d / trials, y = v => T + (H - T - B) * (1 - v / ymax);
  const band = bands.map(d => `${x(d[0])},${y(d[2][1])}`).concat(bands.slice().reverse().map(d => `${x(d[0])},${y(d[2][0])}`)).join(" ");
  const line = bands.map(d => `${x(d[0])},${y(d[1])}`).join(" ");
  const ticks = [0, ymax / 2, ymax].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v * 1000) / 10}%</text>`).join("");
  const xt = [[0, "start"], [trials / 2, "middle"], [trials, "end"]]
    .map(([v, a]) => `<text x="${x(v)}" y="${H - 8}" text-anchor="${a}">${num(v)}</text>`).join("");
  const ex = exact === null ? "" : `<line x1="${L}" x2="${W - R}" y1="${y(exact)}" y2="${y(exact)}" class="exact"/><text x="${W - R}" y="${y(exact) - 6}" text-anchor="end" class="exact-label">exact ${pct(exact)}</text>`;
  el("sim-chart").innerHTML = ticks + xt + `<polygon points="${band}" class="band"/><polyline points="${line}" class="line"/>` + ex;
}

function showHistory() {
  if (!runs.length) return (el("sim-history").innerHTML = "");
  const scale = 1.15 * Math.max(...runs.map(h => h.ci ? h.ci[1] : 0), 0.01);
  const rows = runs.map((h, i) => {
    const bar = h.ci ? `<span class="ci" style="left:${100 * h.ci[0] / scale}%;width:${100 * (h.ci[1] - h.ci[0]) / scale}%"></span>` +
      `<span class="dot" style="left:${100 * h.rate / scale}%"></span>` : "";
    return `<tr><td>${i + 1}</td><td>${h.seed}</td><td>${num(h.trials)}</td><td>${h.ci ? pct(h.rate) : "—"}</td>` +
      `<td>${h.ci ? pct(h.ci[0]) + " to " + pct(h.ci[1]) : "—"}</td><td class="track-cell"><div class="range">${bar}</div></td></tr>`;
  }).join("");
  el("sim-history").innerHTML = `<h3>Your runs of this question</h3><div class="scroll"><table><thead><tr><th>Run</th><th>Seed</th>` +
    `<th>Elections</th><th>Result</th><th>95% interval</th><th>Interval</th></tr></thead><tbody>${rows}</tbody></table></div>` +
    `<p class="key">These are 95% intervals. Use the new seed button for a fresh sample. Consecutive seeds reuse all but one election in equal-sized runs.</p>`;
}

function calculations(r, cutoff, name = letter) {
  const list = (values, f = x => x) => values.map((v, i) => v === null ? null : name(i) + " " + f(v)).filter(Boolean).join(", ");
  return [
    r.stars.length ? `Stars ${list(r.stars)}.` + (r.finalists ? ` Finalists ${name(r.finalists[0])} and ${name(r.finalists[1])}.` +
      ` Runoff ${name(r.finalists[0])} ${r.runoff[0]}, ${name(r.finalists[1])} ${r.runoff[1]}, no preference ${r.runoff[2]}.` : "") : "",
    r.rounds.map((round, i) => `Round ${i + 1}: ${list(round)}`).join(". "),
    r.robin.length ? `Matchups won ${list(r.robin[0], v => v / 2)}.` : "",
    r.approvals.length ? `Approvals at ${cutoff}+ stars ${list(r.approvals)}.` : "",
    r.first.length ? `First choices ${list(r.first)}.` : "",
  ];
}

function explainChange(plan, { profile, result, change, removed, after }) {
  if (!change) return "";
  const [method] = methodsUsed(plan);
  // The reduced profile uses consecutive IDs. Restore the original letters.
  const name = i => letter(removed !== null && i >= removed ? i + 1 : i);
  const from = letter(result.decisions[method].winner), to = name(after.decisions[method].winner);
  let action;
  if (removed !== null) {
    action = `Remove ${letter(removed)} and keep all other marks in the same order.`;
  } else {
    const edits = new Map();
    profile.rows.forEach((row, i) => {
      const before = row.map(letter).join(" &gt; "), next = change.rows[i].map(letter).join(" &gt; ");
      if (before === next) return;
      const edit = `${before} → ${next}`;
      edits.set(edit, (edits.get(edit) || 0) + 1);
    });
    action = `Move ${plan.event === "upward" ? from + " higher" : to + " lower"}. ` +
      [...edits].map(([edit, count]) => `${count} ${count === 1 ? "ballot" : "ballots"} · ${edit}`).join("<br>");
  }
  return `<div class="change"><strong>${METHODS[method]} changes from ${from} to ${to}</strong><p>${action}</p>` +
    `<p><b>Before</b> · ${calculations(result, plan.cutoff)[method]}</p>` +
    `<p><b>After</b> · ${calculations(after, plan.cutoff, name)[method]}</p></div>`;
}

function election(plan, trial) {
  const example = call({ op: "election", plan, trial });
  const { profile: p, result: r } = example;
  const n = p.candidates, names = [...Array(n).keys()].map(letter);
  // Distance and tied-score models carry a separate ranking.
  const order = i => p.rankings ? p.rankings[i] : null;
  const groups = new Map();
  p.rows.forEach((row, i) => {
    const key = JSON.stringify([row, order(i)]);
    groups.set(key, (groups.get(key) || 0) + 1);
  });
  const ballots = [...groups].sort((a, b) => b[1] - a[1]).map(([key, k]) => {
    const [v, o] = JSON.parse(key);
    return `<tr><td>${k}</td>` + (p.kind === "rankings" ? `<td>${v.map(letter).join(" > ")}</td>` : v.map(s => `<td>${s}</td>`).join("")) +
      (o ? `<td>${o.map(letter).join(" > ")}</td>` : "") + "</tr>";
  }).join("");
  const head = p.kind === "rankings" ? "<th>Ranking</th>" : names.map(c => `<th>${c}</th>`).join("") + (p.rankings ? "<th>Ranking</th>" : "");
  const how = calculations(r, plan.cutoff);
  const full = finderLink(plan, trial, r);
  const rows = METHODS.map((m, i) => {
    const d = r.decisions[i];
    const who = d.winner !== null ? `<b>${letter(d.winner)}</b>` : named(d.reason || "unresolved");
    const steps = d.tiebreaks.length ? " Tiebreak: " + named(d.tiebreaks.join(", ")) + "." : "";
    return `<tr><th scope="row">${m}</th><td>${who}</td><td>${how[i] || ""}${steps}</td></tr>`;
  }).join("");
  const leader = r.stars.length ? r.stars.indexOf(Math.max(...r.stars)) : -1;
  const unique = leader >= 0 && r.stars.filter(s => s === r.stars[leader]).length === 1;
  el("sim-election").innerHTML = `<h3>Trial ${num(trial)}</h3>${explainChange(plan, example)}<div class="scroll"><table class="ballots"><caption>Original ballots</caption><thead><tr><th>Voters</th>${head}</tr></thead><tbody>${ballots}</tbody></table></div>` +
    `<div class="scroll"><table><thead><tr><th>Method</th><th>Winner</th><th>How to check</th></tr></thead><tbody>${rows}</tbody></table></div>` +
    `<p class="key">Condorcet winner${p.rankings ? " using the supplied rankings" : ""} · ${r.condorcet === null ? "none" : letter(r.condorcet)}.` +
    (r.stars.length ? ` Highest star total (Score voting): ${unique ? letter(leader) : "tied"}.` : "") +
    ` Recount the original ballots with <code>cargo run --release -- ${esc(cliArgs(plan).join(" "))} --trial ${trial}</code></p>` +
    (full ? `<p><a href="${esc(full)}">Full tabulation and next example →</a></p>` : "");
}

function clearRun() {
  ++token;
  displayedPlan = null;
  el("sim-answer").setAttribute("aria-busy", "false");
  el("sim-figure").hidden = true;
  for (const section of ["answer", "examples", "election", "history", "cli"]) el("sim-" + section).replaceChildren();
}

async function run(plan) {
  const mine = token, parallel = pool;
  const key = JSON.stringify({ ...plan, seed: 0, trials: 0 });
  if (key !== setupKey) [runs, setupKey] = [[], key];
  el("sim-answer").setAttribute("aria-busy", "true");
  const points = [];
  const chunk = Math.max(1, Math.min(Math.ceil(plan.trials / 100), Math.floor(12000 / plan.voters)));
  let total;
  try {
    const exact = exactRate(plan), began = performance.now();
    const timing = () => {
      const ms = performance.now() - began;
      return "Counted in " + (ms < 1000 ? Math.max(1, Math.round(ms)) + " ms " : (ms / 1000).toFixed(1) + " s ") +
        (parallel ? `on ${parallel.length} parallel threads.` : "on one thread.");
    };
    let nextPaint = 0;
    for await (total of parallel ? simulateParallel(parallel, plan, chunk) : simulate(call, plan, chunk)) {
      if (mine !== token) return;
      if (!points.length || total.done - points.at(-1)[0] >= plan.trials / 100 || total.done === plan.trials)
        points.push([total.done, total.hits, total.eligible]);
      if (performance.now() >= nextPaint || total.done === plan.trials) {
        nextPaint = performance.now() + 50;
        answer(total, exact, total.done === plan.trials ? timing() : "");
        chart(points, plan.trials, exact);
        await new Promise(r => setTimeout(r, 0));
        if (mine !== token) return;
      }
    }
  } catch (e) {
    if (mine !== token) return;
    // Discard partial totals and replay once if a worker died after startup.
    if (parallel && !pool) return run(plan);
    clearRun();
    el("sim-answer").innerHTML = `<p>${esc(e.message)}</p>`;
    return;
  }
  displayedPlan = plan;
  el("sim-answer").setAttribute("aria-busy", "false");
  const ci = wilson(total.hits, total.eligible);
  runs.push({ seed: plan.seed, trials: plan.trials, rate: total.eligible ? total.hits / total.eligible : 0, ci });
  showHistory();
  el("sim-examples").innerHTML = total.examples.length ? "<h3>Open an example</h3><p class='key'>The first elections where it happened.</p>" +
    total.examples.map(id => `<button type="button" data-trial="${id}">Trial ${num(id)}</button>`).join(" ") :
    total.eligible ? '<p class="key">No matching examples in this sample. A zero count alone cannot prove the event is impossible.</p>' : "";
  el("sim-cli").innerHTML = `<h3>Repeat it and scale it up in Rust</h3><pre><code>cargo run --release -- ${esc(cliArgs(plan).join(" "))}</code></pre>` +
    `<p class="key">The <a href="guide.html">Rust client</a> gives the same rate. Raise <code>--trials</code> to 1000000 for a larger sample. ` +
    `Add <code>--json &gt; study.json</code> to save the run and <code>replay study.json</code> to check it.</p>`;
  if (location.protocol !== "file:") shareUrl(plan);
}

function shareUrl(plan) {
  const q = new URLSearchParams({ event: plan.event, a: plan.pair[0], b: plan.pair[1], model: plan.model, candidates: plan.candidates,
    voters: plan.voters, trials: plan.trials, seed: plan.seed, cutoff: plan.cutoff, plain: Number(plan.no_tiebreaks) });
  window.history.replaceState(null, "", "?" + q + "#simulator");
}

/**
 * Start one Web Worker per core (at most 8), each running its own copy of the module.
 * Resolves to their call functions, or null if workers are unavailable: then the page
 * counts on its main thread, with the same results.
 */
async function workers(module) {
  const size = Math.min(navigator.hardwareConcurrency || 1, 8);
  if (typeof Worker === "undefined" || size < 2) return null;
  const cleanups = [];
  let stopped = false;
  function stop(error) {
    if (stopped) return;
    stopped = true;
    pool = null;
    for (const close of cleanups) close(error);
  }
  const one = () => new Promise((ready, fail) => {
    const w = new Worker(new URL("worker.js", import.meta.url), { type: "module" });
    const waiting = new Map();
    cleanups.push(error => {
      w.terminate();
      fail(error);
      for (const [, reject] of waiting.values()) reject(error);
      waiting.clear();
    });
    let id = 0;
    w.onmessage = ({ data }) => {
      if (stopped) return;
      if (data.ready) {
        ready(request => new Promise((ok, no) => {
          waiting.set(++id, [ok, no]);
          w.postMessage({ id, request });
        }));
        return;
      }
      const [ok, no] = waiting.get(data.id);
      waiting.delete(data.id);
      if (data.error) no(new Error(data.error));
      else ok(data.reply);
    };
    w.onerror = e => {
      e.preventDefault();
      stop(new Error(e.message));
    };
    w.onmessageerror = () => stop(new Error("Unreadable worker reply"));
    w.postMessage({ module });
  });
  const timer = setTimeout(() => stop(new Error("Worker startup timed out")), 5000);
  try {
    const calls = await Promise.all(Array.from({ length: size }, one));
    return stopped ? null : calls;
  } catch (error) {
    stop(error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function start() {
  clearRun();
  sync();
  try {
    run(readPlan());
  } catch (e) {
    el("sim-answer").innerHTML = `<p>${esc(e.message)}</p>`;
  }
}

form.onsubmit = e => { e.preventDefault(); start(); };
form.onchange = () => start();
el("sim-reseed").onclick = () => {
  input.seed.value = String(Math.floor(Math.random() * 1e9) * 1e6);
  start();
};
el("sim-examples").onclick = e => {
  const b = e.target.closest("button[data-trial]");
  if (b && displayedPlan) election(displayedPlan, Number(b.dataset.trial));
};

try {
  const bytes = await (await fetch(new URL("simulator.wasm", import.meta.url))).arrayBuffer();
  const module = await WebAssembly.compile(bytes);
  call = await engine(module);
  pool = await workers(module);
  const q = new URLSearchParams(location.search);
  for (const f of fields) {
    const v = q.get(f);
    if (v !== null && (input[f].tagName !== "SELECT" || [...input[f].options].some(o => o.value === v))) input[f].value = v;
  }
  plainBox.checked = q.get("plain") === "1";
  form.hidden = false;
  status.hidden = true;
  start();
} catch (e) {
  status.textContent = "The simulator could not start (" + e.message + "). Open the page from a web server, or use the Rust commands below.";
}
