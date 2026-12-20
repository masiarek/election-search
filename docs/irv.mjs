// Render one Rust count as a transfer table and Universal Tabulator JSON.
// RCVis accepts round results. No ballots or network requests are needed.
import { ballotOrder, irvRounds, letter } from "./reports.mjs";

const guide = "https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV_IRV_reporting.html";
const byName = pairs => Object.fromEntries(pairs.map(([i, n]) => [letter(i), String(n)]));

export function rcvis(x) {
  const { candidates, voters, model, seed } = x.plan;
  const winner = x.result.decisions[1].winner;
  if (winner == null) throw Error("An RCVis report needs a decided election.");
  return {
    config: { contest: `Election Search · synthetic RCV-IRV · ${candidates} candidates · ${voters} voters · ${model} · seed ${seed} · trial ${x.trial}` },
    results: irvRounds(x).map(({ round, live, out, transfers }, k) => ({
      round: k + 1,
      tally: byName(live.map(i => [i, round[i]])),
      tallyResults: [out === undefined ? { elected: letter(winner), transfers: {} } :
        { eliminated: letter(out), transfers: byName(transfers) }]
    }))
  };
}

export function traceBallot(x, i) {
  const { rows, rankings } = x.profile;
  const order = ballotOrder(rows[i], rankings?.[i]);
  let position = 0;
  const steps = x.result.rounds.map(round => {
    const previous = position;
    while (round[order[position]] === null) position++;
    return { to: order[position], skipped: order.slice(previous + 1, position) };
  });
  return { order, steps };
}

function follow(root, x) {
  const picker = root.querySelector(".follow select");
  const paths = x.profile.rows.map((_, i) => traceBallot(x, i));
  picker.replaceChildren(...paths.map(({order}, i) =>
    new Option(`${i + 1} · ${order.map(letter).join(" > ")}`, i)));
  // Start on the most informative ballot. Retain the original input numbers.
  const skip = paths.findIndex(p => p.steps.some(s => s.skipped.length));
  const moved = paths.findIndex(p => p.steps[0].to !== p.steps.at(-1).to);
  picker.selectedIndex = skip >= 0 ? skip : Math.max(0, moved);
  picker.onchange = () => {
    const i = picker.selectedIndex, {steps} = paths[i];
    root.querySelector(".follow p").textContent = steps.map(({ to, skipped }, k) => {
      const prev = steps[k - 1]?.to;
      const verb = !k ? "Counts for" : prev === to ? "Stays with" :
        (skipped.length ? `Skips ${skipped.map(letter).join(", ")} and moves to` : "Moves to");
      return `Round ${k + 1} · ${verb} ${letter(to)}.`;
    }).join(" ");
  };
  picker.onchange();
}

export function showRounds(root, x, download) {
  const { model, candidates, voters, seed } = x.plan;
  const rounds = irvRounds(x);
  const winner = x.result.decisions[1].winner;
  const tables = rounds.map(({ round, live, active, out, transfers }, k) => {
    const last = out === undefined;
    const destinations = transfers.map(([i, n]) => `${n} to ${letter(i)}`).join(", ");
    const decision = last ? `${letter(winner)} wins with ${round[winner]} of ${active} votes` :
      `${letter(out)} eliminated · ${destinations || "no votes to move"}`;
    const rows = live.map(i => {
      const share = 100 * round[i] / active;
      const gain = k ? round[i] - rounds[k - 1].round[i] : 0;
      const label = i === out ? "Out" : last && i === winner ? "Winner" : "";
      return `<tr><th scope="row">${letter(i)}</th>
        <td>${round[i]}</td><td><span class="share"><span style="width:${share}%"></span></span>${share.toFixed(1)}%</td>
        <td>${gain ? "+" + gain : k ? "0" : "—"}</td>
        <td class="${i === out ? "removed" : "elected"}">${label}</td></tr>`;
    });
    return `<div class="round"><h4>Round ${k + 1} · ${decision}</h4>
      <div class="scroll" tabindex="0"><table aria-label="Round ${k + 1}, ${active} active ballots">
      <thead><tr><th>Who</th><th>Votes</th><th>Active share</th><th>Gain</th><th>Result</th></tr></thead>
      <tbody>${rows.join("")}</tbody></table></div></div>`;
  });
  const open = root.querySelector("details")?.open ?? candidates <= 4;
  root.innerHTML = `<div class="find-line"><h3>RCV-IRV rounds</h3>
    <a href="${guide}">How to read the count</a>
    <button type="button">Download RCVis JSON</button></div>
    <p class="key">All ${voters} ballots rank every candidate and stay active. <a href="reporting.html#why-does-the-finder-show-zero-exhausted-ballots">Exhausted ballots · 0</a>.
    A majority takes ${Math.floor(voters / 2) + 1} votes. ${rounds.length === 1 ? "The winner has a majority immediately." : "Gain shows incoming transfers since the previous round."}</p>
    ${rounds.length > 1 ? `<div class="follow"><label>Follow a ballot <select></select></label>
      <p class="key" aria-live="polite"></p></div>` : ""}
    <details ${open ? "open" : ""}><summary>${rounds.length === 1 ? "First choices" : `Votes and transfers across ${rounds.length} rounds`}</summary>${tables.join("")}</details>
    <p class="key">For a flow diagram, upload the downloaded results to <a href="https://rcvis.com/">RCVis</a>.
    The file contains only totals and transfers from this synthetic count. Nothing is uploaded automatically.</p>`;
  if (rounds.length > 1) follow(root, x);
  root.querySelector("button").onclick = () => download(JSON.stringify(rcvis(x), null, 2) + "\n",
    `rcv-irv-${model}-${candidates}-${voters}-seed${seed}-trial${x.trial}.json`);
}
