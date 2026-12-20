// All charts read the same paired counts. The finder samples a conditional
// subset. No frequencies are estimated from the examples it selects.
const root = document.querySelector("[data-study]");
const sizes = root.id === "chart";
const large = root.dataset.study === "large";
const models = new Map([
  ["strict-stars", "Distinct stars · up to 6"], ["seeded-stars", "Equal stars · seeded order"],
  ["left-to-right", "Equal stars · left to right"], ["spatial", "Voters on a line"]
]);
const metrics = [
  ["score_cw", "Beats every rival", "Original scores"],
  ["top_stars", "Most stars", "Unique highest total"],
  ["score_schulze", "Schulze", "Original scores"],
  ["schulze_no_cw", "Schulze without a Condorcet winner", "Original scores"],
  ["rank_cw", "Beats every rival", "Strict rankings"],
  ["rank_schulze", "Schulze", "Strict rankings"]
];
const num = n => n.toLocaleString("en-US");
const pct = (a, b) => b ? (100 * a / b).toFixed(2) + "%" : "—";
function interval(a, b) {
  if (!b) return "—";
  const p = a / b, z = 1.95996398454, d = 1 + z*z/b;
  const mid = (p + z*z/(2*b)) / d;
  const half = z * Math.sqrt((p*(1-p) + z*z/(4*b))/b) / d;
  return [Math.max(0, mid-half), Math.min(1, mid+half)].map(x => (100*x).toFixed(2)).join("–") + "%";
}
function bar(a, b, kind) {
  return `<span class="track ${kind}" aria-hidden="true"><i style="width:${b ? 100*a/b : 0}%"></i></span>`;
}
function select(name, label, options, initial, q) {
  const field = document.createElement("label"), control = document.createElement("select");
  field.textContent = label;
  control.name = name;
  for (const [value, title] of options) control.add(new Option(title, value));
  control.value = q.get(name);
  if (!control.value) control.value = initial;
  field.append(control);
  root.querySelector(".study-settings").append(field);
  return control;
}
function install({ cells, seed, trials }) {
  root.innerHTML = '<div class="study-settings"></div><div class="study-result" aria-live="polite"></div>';
  const q = new URLSearchParams(location.search);
  const choices = k => [...new Set(cells.map(c => c[k]))].map(n => [n, n]);
  const voters = select("voters", "Voters", choices("voters"), large ? 101 : 17, q);
  const candidates = select("candidates", "Candidates", choices("candidates").filter(([n]) => !large || n > 6), large ? 7 : 3, q);
  const model = select("model", "Ballots", [...models].filter(([k]) => !large || k !== "strict-stars"),
    large || +candidates.value > 6 ? "seeded-stars" : "strict-stars", q);
  const subset = !sizes && select("subset", "Compare", [["all", "Both decided"], ["different", "Different winners"]], "all", q);
  function draw(update, changed) {
    // Keep all sizes selectable. A seventh distinct score does not exist.
    if (model.value === "strict-stars" && +candidates.value > 6) {
      if (changed === model) candidates.value = 6;
      else model.value = "seeded-stars";
    }
    const strict = model.value === "strict-stars";
    for (const opt of candidates.options)
      opt.textContent = strict && +opt.value > 6 ? opt.value + " · equal stars" : opt.value;
    const v = +voters.value, n = +candidates.value, m = model.value;
    const rows = cells.filter(c => c.voters === v && (!large || c.candidates > 6));
    const cell = rows.find(c => c.candidates === n);
    const s = cell.models[m];
    const query = new URLSearchParams({ candidates: n, voters: v, model: m });
    const sim = k => "simulate.html?" + new URLSearchParams({ event:"different", a:0, b:1, model:m,
      candidates:k, voters:v, trials, seed, plain:0 }) + "#simulator";
    const only = subset && subset.value === "different";
    if (update) {
      const params = new URLSearchParams(query);
      if (only) params.set("subset", "different");
      history.replaceState(null, "", "?" + params + "#" + root.id);
    }
    const output = [];
    const gallery = n < 6 ? "field-examples" : n === 6 ? "six-candidates" : "above-six";
    const see = gallery + ".html#" + n + "-candidates";
    const switchPage = large ? "candidate-count.html?" + query + "#chart" :
      "above-six.html?" + new URLSearchParams({ candidates: Math.max(7,n), voters:v,
        model:strict ? "seeded-stars" : m }) + "#chart";
    output.push(`<p class="study-links"><a href="${see}">${n} candidates · illustrated example</a><a href="${switchPage}">${large ? "Compare 3–10" : "Explore 7–10 candidates →"}</a></p>`);
    if (large) {
      const links = rows.map(({candidates:k}) => {
        const params = new URLSearchParams({candidates:k, voters:v, model:m});
        return `<a href="above-six.html?${params}#chart" aria-label="${k} candidates"${k === n ? ' aria-current="true"' : ''}>${k}</a>`;
      });
      output.push(`<nav class="field-links" aria-label="Chart by candidate count">Candidates ${links.join("")}</nav>`);
    }
    if (n > 6 && m === "seeded-stars")
      output.push(`<p class="key">With ${n} candidates and six scores (0–5), some scores must repeat. STAR keeps them equal. For RCV-IRV we <a href="tied-scores.html">shuffle only the tied candidates using a fixed seed</a>.</p>`);
    const title = `${n} candidates · ${v} voters · ${models.get(m)}`;
    output.push(`<p class="study-label">${title}</p><p class="study-headline">${s.both ?
      pct(s.different,s.both) + " different winners" : "No paired decisions"}</p>
      <p>${num(s.different)} disagreements in ${num(s.both)} elections where both methods chose a winner.
      ${num(trials-s.both)} of ${num(trials)} trials left out.
      ${s.both ? "95% Wilson interval for disagreement " + interval(s.different,s.both) + "." : "The disagreement rate is undefined."}</p>`);
    if (sizes) {
      output.push(`<div class="study-bars">
        <div class="bar-head"><span>Field</span><span>Different<br>of both decided</span><span>Both decided<br>of ${num(trials)}</span></div>`);
      const details = [];
      for (const r of rows) {
        const k = r.candidates, a = r.models[m];
        if (!a) continue;
        output.push(`<button type="button" class="bar-row" data-field="${k}" aria-pressed="${n===k}"
          aria-label="${k} candidates, ${num(a.different)} different in ${num(a.both)} decided">
          <strong>${k}</strong><span>${pct(a.different,a.both)}${bar(a.different,a.both,"gap")}<small>${num(a.different)} / ${num(a.both)}</small></span>
          <span>${pct(a.both,trials)}${bar(a.both,trials,"kept")}<small>${num(a.both)} / ${num(trials)}</small></span></button>`);
        details.push(`<tr><th scope="row"><a href="${sim(k)}">${k}</a></th><td>${num(a.both-a.different)}</td><td>${num(a.different)}</td><td>${num(a.star_decided-a.both)}</td><td>${num(a.irv_decided-a.both)}</td><td>${num(trials-a.star_decided-a.irv_decided+a.both)}</td><td>${interval(a.different,a.both)}</td></tr>`);
      }
      output.push(`</div><p class="key">Select a row for its counts and links. Both scales run from 0 to 100%. ${strict ?
        `<a href="${switchPage}">See 7–10 candidates with equal stars</a>. Distinct scores run out at six.` :
        "A dash means no eligible elections. A small denominator makes the estimate imprecise."}</p>
        <details><summary>All outcomes and 95% intervals</summary><div class="scroll" tabindex="0"><table><thead><tr>
        <th>Field</th><th>Agree</th><th>Differ</th><th>Only STAR decides</th><th>Only RCV-IRV decides</th><th>Neither</th><th>Disagreement interval</th>
        </tr></thead><tbody>${details.join("")}</tbody></table></div></details>`);
    } else {
      const eligible = only ? s.different : s.both;
      output.push(`<p>${only ? "Keep only the disagreements." : "Keep all paired decisions."} Each test starts with ${num(eligible)} elections and keeps those with a unique target. The fourth row also requires no direct winner on scores.</p>
        <div class="study-bars"><div class="metric-row bar-head"><span>Test · eligible</span><span>STAR</span><span>RCV-IRV</span></div>`);
      const details = [];
      for (const [metric,label,basis] of metrics) {
        if (strict && metric.startsWith("rank_")) continue;
        const t = s[metric], den = only ? t.different : t.n;
        const a = only ? t.different_star : t.star, b = only ? t.different_irv : t.irv;
        output.push(`<div class="metric-row"><span>${label}<small>${basis} · ${num(den)}</small></span>
          <span>${pct(a,den)}${bar(a,den,"kept")}<small>${num(a)} / ${num(den)}</small></span>
          <span>${pct(b,den)}${bar(b,den,"gap")}<small>${num(b)} / ${num(den)}</small></span></div>`);
        details.push(`<tr><td>${label} · ${basis}</td><td>${interval(a,den)}</td><td>${interval(b,den)}</td></tr>`);
      }
      output.push(`</div><p class="key">${strict ? "Scores and rankings give identical pairwise comparisons here. " : ""}A dash means no eligible cases. Both methods can miss the target. ${only ? "" : "Both can match it."}</p>
        <details><summary>95% Wilson intervals for each rate</summary><div class="scroll" tabindex="0"><table><thead><tr><th>Test</th><th>STAR</th><th>RCV-IRV</th></tr></thead><tbody>${details.join("")}</tbody></table></div></details>
        <p><strong>Compare just the two winners.</strong> In ${num(s.different)} disagreements, the original scores favor the STAR winner in ${num(s.pair_star)}, the RCV-IRV winner in ${num(s.pair_irv)} and split evenly in ${num(s.different-s.pair_star-s.pair_irv)}.</p>`);
    }
    if (["left-to-right","seeded-stars"].includes(m)) {
      const z = cell.sensitivity;
      output.push(`<p class="study-note"><strong>Switch only the order of tied scores.</strong> Keeping the same ${num(trials)} score profiles, both RCV-IRV orders decide ${num(z.both)} times. ${z.both ?
        `The winner switches in ${num(z.changed)} (${pct(z.changed,z.both)}).` : "No change rate can be estimated."}
        Only left to right decides in ${num(z.left_only)}. Only the seeded order decides in ${num(z.seeded_only)}. This check includes trials where STAR was unresolved.</p>`);
    }
    output.push(`<p class="study-links"><a href="${sizes ? 'best.html?'+query+'#benchmark' : 'candidate-count.html?'+query+'#chart'}">${sizes ? "Compare winner tests" : "Vary candidate count"}</a>
      <a href="${sim(n)}">Run ${num(trials)} trials</a>${s.different ? `<a href="star-irv.html?${query}#finder">Find a disagreement</a>` : ""}</p>`);
    const result = root.querySelector(".study-result");
    result.innerHTML = output.join("");
    for (const row of result.querySelectorAll("[data-field]")) row.onclick = () => {
      candidates.value = row.dataset.field;
      draw(true);
      result.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    };
  }
  root.addEventListener("change", event => draw(true, event.target));
  draw(false);
}
fetch("benchmarks.json" + new URL(import.meta.url).search).then(r => {
  if (!r.ok) throw Error(r.statusText);
  return r.json();
}).then(install).catch(() => {
  root.innerHTML = '<p>Interactive results unavailable. Read the examples below or <a href="benchmarks.json">open the counts</a>.</p>';
});
