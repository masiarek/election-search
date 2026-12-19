import { engine, METHODS } from "./engine.mjs";
import { comparisons, sizes, searchPlan, replay, findNext, report, checkHastings,
  letter, grouped, winnerNotes, yaml } from "./reports.mjs";

const el = id => document.getElementById(id);
const mode = el("find-mode"), size = el("find-size"), status = el("find-status");
const formats = {
  brief: "Winner, totals, finalist votes and any tiebreak. A short answer for a results page.",
  rounds: "Check the score distribution, who advanced and how many voters preferred each finalist.",
  full: "All three counts, grouped ballots, pairwise matrix, transfers, original input and replay command.",
};
const review = location.pathname.endsWith("reporting.html");
const choices = document.querySelectorAll("[data-format]");
let call, current, start, generation = 0, format = "full";
let worker, includeLH = false, lh = "", pending = false, timer;

function download(text, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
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
  return new URLSearchParams({ mode: mode.value, size: size.value, trial: x.trial });
}
function renderReport() {
  if (!current) return;
  const link = new URL("find.html?" + params(current), location.href);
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
        const link = new URL("find.html?" + params(current), location.href);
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
  link.href = (review ? "find.html?" : "reporting.html?") + query + "#finder";
  link.textContent = review ? "Open this example in the generator" : "Compare report formats";
  const rate = new URLSearchParams({ event: p.event, a: p.pair[0], b: p.pair[1], model: p.model,
    candidates: p.candidates, voters: p.voters, trials: 10000, seed: p.seed, plain: Number(p.no_tiebreaks) });
  el("frequency").href = "simulate.html?" + rate + "#simulator";
  const notes = winnerNotes(r);
  el("trial-label").textContent = "Trial " + x.trial.toLocaleString("en-US") + " · Seed " + p.seed;
  el("winners").innerHTML = [0, 2, 1].map(i => `<div>
    <span>${METHODS[i]}</span><strong>${letter(r.decisions[i].winner)} wins</strong>
    <p>${notes[i]}</p></div>`).join("");
  el("find-filter").textContent = p.event === "different" ?
    "The selected pair must disagree. We show a third winner for context. The frequency study only requires the selected pair to decide." :
    p.no_tiebreaks ? "Three winners. No method needed a tiebreak to decide the result." :
    "Each candidate wins one matchup. Ranked Robin breaks the cycle by adding each candidate’s head-to-head margins.";
  el("find-rows").innerHTML = `<thead><tr><th scope="col">Voters</th>${names.map(name =>
    `<th scope="col">${name}</th>`).join("")}<th scope="col">Ranking</th></tr></thead><tbody>` +
    grouped(profile.rows).map(g => `<tr><td>${g.count}</td>${g.row.map(v => `<td>${v}</td>`).join("")}<td>${g.order}</td></tr>`).join("") +
    "</tbody>";
  el("find-stars").textContent = "Total stars    " + names.map((name, i) => name + " " + r.stars[i]).join("  ·  ");
  el("found").hidden = false;
  el("find-next").disabled = false;
  status.classList.add("visually-hidden");
  status.textContent = el("trial-label").textContent + ". " + [0, 2, 1].map(i =>
    METHODS[i] + " elects " + letter(r.decisions[i].winner)).join(". ");
  start = x.trial + 1;
  el("lh-status").textContent = "Optional independent recount. Loads Python and the Library engine on demand. Ballots stay in your browser.";
  if (includeLH) requestRecount();
  else renderReport();
  if (hash === "#tabulation") el("tabulation").scrollIntoView();
}

async function search(navigation, requested = null) {
  const id = ++generation;
  clearTimeout(timer);
  lh = "";
  pending = false;
  current = null;
  const plan = searchPlan(mode.value, size.value);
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
        const x = replay(call, plan, trial);
        if (x) { show(x, navigation); return; }
      }
      status.textContent = "This link does not identify a matching election. Start a new search to see the first match.";
      button.textContent = "Start search";
    } else {
      let t = performance.now();
      for (const { found, next } of findNext(call, plan, start)) {
        if (found) { show(found, navigation); return; }
        start = next;
        if (performance.now() - t > 18) {
          status.textContent = "Searching through trial " + (start - 1).toLocaleString("en-US") + "…";
          await new Promise(resolve => setTimeout(resolve, 0));
          if (id !== generation) return;
          t = performance.now();
        }
      }
      if (start > plan.trials) {
        status.textContent = "Reached the end of this seed’s ten million trials.";
        start = 1;
        button.textContent = "Restart";
      } else {
        status.textContent = "No match in the last 100,000 trials. You can keep looking.";
        button.textContent = "Keep searching";
      }
    }
  } catch (error) {
    status.textContent = "Could not show this example. " + error.message;
  }
  button.disabled = false;
}

function restore() {
  const query = new URLSearchParams(location.search);
  const filter = query.get("mode") || "three", field = query.get("size") || "3-5";
  mode.value = Object.hasOwn(comparisons, filter) ? filter : "three";
  size.value = sizes.includes(field) ? field : "3-5";
  start = 1;
  search("replace", filter !== mode.value || field !== size.value ? "invalid" : query.get("trial"));
}

try {
  call = await engine(await (await fetch(new URL("simulator.wasm", import.meta.url))).arrayBuffer());
  el("find-form").hidden = false;
  el("ballot-view").open = !review;
  el("find-form").onchange = () => { start = 1; search("push"); };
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
  const key = () => "stars-" + size.value + "-seed42-" + current.trial;
  el("save-input").onclick = () => download(yaml(current), key() + ".yaml");
  el("copy-report").onclick = e => copy(e.currentTarget, el("find-report").textContent);
  el("save-report").onclick = () => download(el("find-report").textContent,
    key() + (format === "full" ? "_tabulated" : "_" + format) + ".txt");
  restore();
} catch (error) {
  status.textContent = "Could not load the simulator. " + error.message;
}
