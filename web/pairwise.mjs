// A compact reader for the original scores and the completed rankings.
// Keep the full set available in a spreadsheet-friendly download.
import { letter, scorePairs, pairCsv } from "./reports.mjs";

export function pairwise(root, x, download) {
  const { plan, result: r } = x;
  const [s, i] = r.decisions.map(d => d.winner);
  const scores = scorePairs(x);
  const tied = x.profile.rows.some(row => new Set(row).size < row.length);
  const n = plan.candidates, pairs = n * (n - 1) / 2;
  root.innerHTML = `<div class="find-line"><h3>Head-to-head comparisons</h3>
    <button type="button">All ${pairs} pairs · CSV</button></div>
    <div class="pair-controls">
      <label>Compare <select class="focus-name"></select></label>
      <label ${tied ? "" : "hidden"}>Using <select class="basis">
        <option value="scores">Original stars</option>
        <option value="ranks">RCV-IRV rankings</option>
      </select></label>
    </div>
    <div aria-live="polite" class="match-summary"></div>
    <details><summary>See all ${n - 1} rivals</summary>
      <div class="scroll" tabindex="0"><table aria-label="One candidate against each rival"></table></div>
      <p class="key">Margin means votes for the selected candidate minus votes for the rival. The other winner appears first, followed by any remaining STAR finalists and then the closest races.</p>
    </details>`;
  const who = root.querySelector(".focus-name"), basis = root.querySelector(".basis");
  who.replaceChildren(...r.stars.map((_, k) => new Option(letter(k) +
    (k === s ? " · STAR winner" : k === i ? " · RCV-IRV winner" : ""), k)));
  who.value = s;
  function draw() {
    const ranks = basis.value === "ranks";
    const p = ranks ? r.pairs : scores;
    const k = Number(who.value), name = letter(k);
    const other = k === s ? i : s;
    const rivals = p[k].map((v, j) => ({
      j, v, against: p[j][k], equal: plan.voters - v - p[j][k], margin: v - p[j][k]
    })).filter(row => row.j !== k);
    const priority = j => j === other ? 0 : r.finalists.includes(j) ? 1 : 2;
    rivals.sort((a,b) => priority(a.j) - priority(b.j) || Math.abs(a.margin) - Math.abs(b.margin));
    const wins = rivals.filter(t => t.margin > 0).length;
    const losses = rivals.filter(t => t.margin < 0).length;
    const top = rivals[0];
    root.querySelector(".match-summary").innerHTML =
      `<p><strong>${name} vs ${letter(other)} · ${top.v}–${top.against}</strong>${!ranks ? " · " + top.equal + " equal" : ""}</p>` +
      `<p class="key">${name} against all rivals · ${wins} wins · ${losses} losses · ${n - 1 - wins - losses} ties. ` +
      (ranks ? (["spatial", "clustered", "map"].includes(plan.model) ? "Rankings follow distance before rounding." : "This comparison uses the assumed order inside ties.") : "Equal stars give neither side a vote.") + "</p>";
    root.querySelector("table").innerHTML = `<thead><tr><th>Rival</th><th>For ${name}</th>${ranks ? "" : "<th>Equal</th>"}<th>Against</th><th>Margin</th></tr></thead>` +
      "<tbody>" + rivals.map(t => `<tr><th scope="row">${letter(t.j)}</th><td>${t.v}</td>` +
        (ranks ? "" : `<td>${t.equal}</td>`) + `<td>${t.against}</td><td>${t.margin > 0 ? "+" : ""}${t.margin}</td></tr>`).join("") + "</tbody>";
  }
  who.onchange = basis.onchange = draw;
  root.querySelector("button").onclick = () => download(pairCsv(x),
    `pairs-${plan.model}-${n}-${plan.voters}-seed${plan.seed}-trial${x.trial}.csv`);
  draw();
}
