import { engine, METHODS } from "./engine.mjs";
import { pairwise } from "./pairwise.mjs";
import { showRounds } from "./irv.mjs";
import { mountReplay } from "./replay.mjs";
import { comparisons, sizes, searchPlan, replay, findNext, report, checkHastings,
  pairModels, pairParams, pairVoters, comparison, sensitivity, schulzeCheck,
  letter, grouped, winnerNotes, yaml } from "./reports.mjs";

const el = id => document.getElementById(id);
const mode = el("find-mode"), size = el("find-size"), status = el("find-status");
const candidates = el("find-candidates"), voters = el("find-voters"), model = el("find-model");
const previous = el("find-prev"), pairOnly = !!previous;
const favor = el("find-form").elements.favor, test = el("find-test");
const focus = () => pairOnly && favor.value !== "any" ? { favor: favor.value, test: test.value } : null;
const panel = el("replay");
let player;
panel.ontoggle = () => { if (!panel.open) player?.stop(); };
window.addEventListener("hashchange", () => {
  if (location.hash === "#replay") panel.open = true;
});
const methods = pairOnly ? [0, 1] : [0, 2, 1];
const formats = pairOnly ? {
  brief: "Both winners, STAR scores and the deciding votes.",
  rounds: "STAR scoring and runoff, followed by each RCV-IRV round and transfer.",
  full: "Both methods, all ballots, head-to-head comparisons, transfers, original scores and replay command.",
} : {
  brief: "Winner, totals, finalist votes and any tiebreak. A short answer for a results page.",
  rounds: "Check the score distribution, who advanced and how many voters preferred each finalist.",
  full: "All three counts, grouped ballots, pairwise matrix, transfers, original input and replay command.",
};
const review = location.pathname.endsWith("reporting.html");
const choices = document.querySelectorAll("[data-format]");
let call, current, start, generation = 0, format = "full";
let worker, includeLH = false, lh = "", pending = false, timer;
let firstTrial, backStart;

function syncModel() {
  const large = Number(candidates.value) > 6;
  if (large && model.value === "strict-stars") model.value = "left-to-right";
  model.querySelector('[value="strict-stars"]').disabled = large;
  el("field-limit").hidden = !large;
  test.disabled = !focus();
}

function download(text, name) {
  const a = document.createElement("a");
  const type = { svg: "image/svg+xml", csv: "text/csv", json: "application/json" }[name.split(".").at(-1)] || "text/plain";
  a.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function copy(button, value) {
  try {
    await navigator.clipboard.writeText(value);
    const old = button.textContent;
    button.disabled = true;
    button.textContent = "Copied";
    setTimeout(() => { button.textContent = old; button.disabled = false; }, 1600);
  } catch {
    window.prompt("Copy the selected text", value);
  }
}

function params(x) {
  if (pairOnly) {
    const query = pairParams(x.plan, x.trial);
    if (focus()) for (const [key, value] of Object.entries(focus())) query.set(key, value);
    return query;
  }
  return new URLSearchParams({ mode: mode.value, size: size.value, trial: x.trial });
}
function exampleUrl() {
  return new URL((pairOnly ? "star-irv.html?" : "find.html?") + params(current), location.href);
}
function renderReport() {
  if (!current) return;
  const link = exampleUrl();
  choices.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.format === format)));
  el("format-help").textContent = formats[format];
  el("recount").hidden = format !== "full";
  el("run-lh").disabled = pending;
  el("run-lh").textContent = pending ? "Counting with Larry Hastings’s engine…" :
    lh ? "Use the Rust report only" : "Include Larry Hastings’s STAR report";
  const text = report(current, format, link.href, lh);
  el("find-report").textContent = text;
  el("line-count").textContent = text.trimEnd().split("\n").length + " lines";
  el("report-length").hidden = el("report-end").hidden = format === "brief";
  // Keep a complete Rust export available while the optional engine loads.
  el("save-report").textContent = pending && format === "full" ? "Download Rust .txt" : "Download .txt";
}

function recountFailed() {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
  includeLH = pending = false;
  el("lh-status").textContent = "The independent engine could not run. The Rust report and input are available. Try again with access to jsDelivr and GitHub.";
  renderReport();
}
function requestRecount() {
  pending = true;
  el("lh-status").textContent = "Recounting these same ballots in this browser. The first load may take a moment.";
  renderReport();
  if (!worker) {
    try {
      worker = new Worker(new URL("./hastings.js", import.meta.url));
    } catch { recountFailed(); return; }
    worker.onerror = recountFailed;
    worker.onmessage = ({ data }) => {
      if (data.id !== generation) return;
      if (data.error) { recountFailed(); return; }
      clearTimeout(timer);
      pending = false;
      const ok = checkHastings(data.text, current.result);
      const message = ok ? "The scores, finalists, runoff and winner match Rust." :
        "Check both counts. The independent output could not be confirmed against Rust.";
      const label = "[Larry Hastings’s STAR engine · STAR Voting Library f6e6993]\n" + message;
      // On a discrepancy preserve both outputs, including the original Rust count.
      if (ok) lh = label + "\n" + data.text;
      else {
        const link = exampleUrl();
        lh = report(current, "rounds", link.href) + "\n" + label + "\n" + data.text;
      }
      el("lh-status").textContent = "Larry Hastings’s STAR report is included. " + message;
      renderReport();
    };
  }
  timer = setTimeout(recountFailed, 60000);
  worker.postMessage({ id: generation, yaml: yaml(current) });
}

function show(x, navigation) {
  current = x;
  const { plan: p, profile, result: r } = x;
  const query = params(x), names = r.stars.map((_, i) => letter(i));
  const hash = navigation === "replace" ? location.hash : "";
  history[navigation + "State"](null, "", "?" + query + hash);
  const link = el("review-link");
  link.href = pairOnly ? "scores.html" : (review ? "find.html?" : "reporting.html?") + query + "#finder";
  link.textContent = pairOnly ? "How scores become rankings" :
    review ? "Open this example in the generator" : "Compare report formats";
  const rate = new URLSearchParams({ event: p.event, a: p.pair[0], b: p.pair[1], model: p.model,
    candidates: p.candidates, voters: p.voters, trials: 10000, seed: p.seed, plain: Number(p.no_tiebreaks) });
  el("frequency").href = "simulate.html?" + rate + "#simulator";
  el("frequency").textContent = focus() ? "Rate of all disagreements" : "How often?";
  if (pairOnly) {
    const q = new URLSearchParams({ candidates: p.candidates, voters: p.voters, model: p.model });
    el("candidate-rates").href = "candidate-count.html?" + q + "#chart";
    el("winner-tests").href = "best.html?" + q + "#benchmark";
    const key = [p.model, p.candidates, p.voters, x.trial].join("-");
    for (const link of document.querySelectorAll("[data-reference]"))
      link.hidden = link.dataset.reference !== key;
  }
  const notes = winnerNotes(r);
  el("trial-label").textContent = "Trial " + x.trial.toLocaleString("en-US") + " · Seed " + p.seed;
  el("winners").innerHTML = methods.map(i => `<div>
    <span>${METHODS[i]}</span><strong>${letter(r.decisions[i].winner)} wins</strong>
    <p>${notes[i]}</p></div>`).join("");
  el("find-filter").textContent = pairOnly ? comparison(x) + " " + schulzeCheck(x) : p.event === "different" ?
    "The selected pair must disagree. We show a third winner for context. The frequency study only requires the selected pair to decide." :
    p.no_tiebreaks ? "Three winners. No method needed a tiebreak to decide the result." :
    "Each candidate wins one matchup. Ranked Robin breaks the cycle by adding each candidate’s head-to-head margins.";
  el("find-ties").hidden = !x.check;
  el("find-ties").textContent = sensitivity(x);
  el("find-rows").innerHTML = `<thead><tr><th scope="col">Voters</th>${names.map(name =>
    `<th scope="col">${name}</th>`).join("")}<th scope="col">${x.check ? "RCV-IRV ranking" : "Ranking"}</th></tr></thead><tbody>` +
    grouped(profile.rows, profile.rankings).map(g => `<tr><td>${g.count}</td>${g.row.map(v =>
      g.row.indexOf(v) !== g.row.lastIndexOf(v) ? `<td><mark>${v}</mark></td>` : `<td>${v}</td>`).join("")}<td>${g.order}${g.tied ? (x.check?.spatial ? ' <a href="spatial.html#the-voter-model">distance</a>' : ' <a href="tied-scores.html">assumed</a>') : ''}</td></tr>`).join("") +
    "</tbody>";
  el("find-stars").textContent = "Total stars    " + names.map((name, i) => name + " " + r.stars[i]).join("  ·  ");
  if (pairOnly) pairwise(el("find-pairs"), x, download);
  showRounds(el("irv-rounds"), x, download);
  if (hash === "#replay") panel.open = true;
  player = mountReplay(panel.querySelector(".replay"), x, download);
  el("found").hidden = false;
  el("find-next").disabled = false;
  status.classList.add("visually-hidden");
  status.textContent = el("trial-label").textContent + ". " + methods.map(i =>
    METHODS[i] + " elects " + letter(r.decisions[i].winner)).join(". ");
  start = x.trial + 1;
  backStart = x.trial - 1;
  if (previous) previous.disabled = x.trial === firstTrial || !backStart;
  el("lh-status").textContent = "Optional independent recount. Loads Python and the Library engine on demand. Ballots stay in your browser.";
  if (includeLH) requestRecount();
  else renderReport();
  if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
}

async function search(navigation, requested = null, back = false) {
  const id = ++generation;
  const old = current;
  player?.stop();
  const filter = focus();
  clearTimeout(timer);
  lh = "";
  pending = false;
  current = null;
  const plan = pairOnly ? searchPlan("star-irv", candidates.value + "-" + voters.value, model.value) :
    searchPlan(mode.value, size.value);
  const from = back ? backStart : start;
  if (previous) previous.disabled = true;
  const button = el("find-next");
  button.disabled = true;
  button.textContent = "Next example →";
  status.classList.remove("visually-hidden");
  status.textContent = "Searching synthetic elections…";
  el("found").hidden = true;
  try {
    if (requested !== null) {
      const trial = Number(requested);
      if (Number.isSafeInteger(trial) && trial >= 1 && trial <= plan.trials) {
        const x = replay(call, plan, trial, pairOnly, filter);
        if (x) { show(x, navigation); return; }
      }
      status.textContent = "This link does not identify a matching election. Start a new search to see the first match.";
      button.textContent = "Start search";
    } else {
      let t = performance.now();
      for (const { found, next } of findNext(call, plan, from, { pairOnly, back, filter })) {
        if (found) {
          if (from === 1 && !back) firstTrial = found.trial;
          show(found, navigation);
          return;
        }
        if (back) backStart = next;
        else start = next;
        if (performance.now() - t > 18) {
          status.textContent = "Searching near trial " + next.toLocaleString("en-US") + "…";
          await new Promise(resolve => setTimeout(resolve, 0));
          if (id !== generation) return;
          t = performance.now();
        }
      }
      if (back) {
        const resume = backStart;
        if (!resume) firstTrial = old.trial;
        show(old, "replace");
        backStart = resume;
        status.classList.remove("visually-hidden");
        status.textContent = resume ? "No match in the preceding 100,000 trials. Use Previous to keep looking." :
          "This is the first example with these settings.";
      } else if (start > plan.trials) {
        status.textContent = "Reached the end of this seed’s ten million trials.";
        start = 1;
        button.textContent = "Restart";
      } else {
        status.textContent = "No match in the last 100,000 trials. Keep searching or try five voters.";
        button.textContent = "Keep searching";
      }
      if (pairOnly && old && !back && from > 1) {
        const resume = start, message = status.textContent;
        show(old, "replace");
        start = resume;
        status.classList.remove("visually-hidden");
        status.textContent = message;
      }
    }
  } catch (error) {
    status.textContent = "Could not show this example. " + error.message;
  }
  button.disabled = false;
}

function restore() {
  const query = new URLSearchParams(location.search);
  start = 1;
  firstTrial = null;
  if (pairOnly) {
    const fields = [[candidates, "candidates", "3"], [voters, "voters", "5"], [model, "model", pairModels[0]]];
    let valid = true;
    for (const [select, field, fallback] of fields) {
      select.value = query.get(field) ?? fallback;
      if (!select.value) { select.value = fallback; valid = false; }
    }
    const side = query.get("favor") ?? "any";
    favor.value = "any";
    favor.value = side;
    test.value = query.get("test") ?? "all";
    if (favor.value !== side || !test.value) { valid = false; test.value = "all"; }
    if (Number(candidates.value) > 6 && query.get("model") === "strict-stars") valid = false;
    syncModel();
    search("replace", valid ? query.get("trial") : "invalid");
    return;
  }
  const filter = query.get("mode") || "three", field = query.get("size") || "3-5";
  mode.value = Object.hasOwn(comparisons, filter) ? filter : "three";
  size.value = sizes.includes(field) ? field : "3-5";
  search("replace", filter !== mode.value || field !== size.value ? "invalid" : query.get("trial"));
}

try {
  call = await engine(await (await fetch(new URL("simulator.wasm", import.meta.url))).arrayBuffer());
  if (pairOnly) {
    el("finder").classList.add("pair");
    voters.replaceChildren(...pairVoters.map(n => new Option(n, n)));
    previous.onclick = () => search("push", null, true);
    document.querySelector('[data-format="rounds"]').textContent = "Round by round";
  }
  el("find-form").hidden = false;
  panel.open = pairOnly;
  el("ballot-view").open = !review;
  el("find-form").onchange = () => {
    if (pairOnly) syncModel();
    start = 1;
    firstTrial = null;
    search("push");
  };
  el("find-form").onsubmit = event => { event.preventDefault(); search("push"); };
  window.addEventListener("popstate", () => {
    if (!current || location.search !== "?" + params(current)) restore();
  });
  el("open-full").onclick = () => { format = "full"; renderReport(); };
  const prompt = el("a-reusable-request-for-a-person-or-an-ai")?.parentElement.querySelector("pre code");
  if (prompt) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Copy reporting request";
    btn.onclick = () => copy(btn, prompt.textContent);
    prompt.parentElement.before(btn);
  }
  el("share-trial").onclick = e => copy(e.currentTarget, location.href.split("#")[0]);
  choices.forEach(btn => btn.onclick = () => { format = btn.dataset.format; renderReport(); });
  el("run-lh").onclick = () => {
    includeLH = !includeLH;
    if (includeLH) requestRecount();
    else { lh = ""; el("lh-status").textContent = "Showing the Rust count."; renderReport(); }
  };
  const key = () => (pairOnly ? `star-irv-${current.plan.model}-${current.plan.candidates}-${current.plan.voters}` :
    "stars-" + size.value) + "-seed42-" + current.trial;
  el("save-input").onclick = () => download(yaml(current), key() + ".yaml");
  el("copy-report").onclick = e => copy(e.currentTarget, el("find-report").textContent);
  el("save-report").onclick = () => download(el("find-report").textContent,
    key() + (format === "full" ? "_tabulated" : "_" + format) + ".txt");
  restore();
  const large = el("large-pairs");
  if (large) {
    const plan = searchPlan("star-irv", "26-5", "left-to-right");
    pairwise(large, replay(call, plan, 127, true), download);
  }
} catch (error) {
  status.textContent = "Could not load the simulator. " + error.message;
}
