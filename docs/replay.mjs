import { letter, irvRounds, winnerNotes } from "./reports.mjs";
import { traceBallot } from "./irv.mjs";
import { diagrams, illustration } from "./graphics.mjs";

export function captions(x) {
  const { result: r, profile: {rows} } = x;
  const rounds = irvRounds(x), winner = r.decisions[1].winner, finalists = r.finalists.map(letter);
  const end = rounds.at(-1), [a,b] = r.finalists;
  const steps = [
    ["Add the stars", "Each bar adds up one candidate’s stars across all ballots. " +
      (rows.length <= 17 ? "Each segment is one voter’s contribution. A zero adds no length." : "Longer bars mean more stars.")],
    ["Select the finalists", `${finalists[0]} with ${r.stars[a]} stars and ${finalists[1]} with ${r.stars[b]} advance. ` +
      (r.decisions[0].tiebreaks.some(t => t.startsWith("Scoring")) ?
        "A scoring tie required a tiebreak. See the full tabulation for the decision." :
        "The two highest totals earn the two places.")],
    ["Count runoff votes", (rows.length <= 17 ? "Each tile is one voter’s choice between the finalists. " :
      "Each ballot can give one vote to the higher-scored finalist. ") +
      winnerNotes(r)[0].replace(" A tiebreak selected a finalist.", "")],
  ];
  rounds.forEach(({ out, active, round, live }, k) => {
    const previous = rounds[k - 1];
    const transfer = previous?.transfers.map(([i, v]) =>
      `${letter(i)} gains ${v} ${v === 1 ? "vote" : "votes"}`).join(" and ");
    const first = live.map(i => `${letter(i)} ${round[i]}`).join(", ");
    const intro = k === 0 ? `First choices give ${first}. ` :
      previous.round[previous.out] === 1 ? `${letter(previous.out)}’s one ballot moves to ${letter(previous.transfers[0][0])}. ` :
      transfer ? `After ${letter(previous.out)} drops out, ${transfer}. ` :
        `${letter(previous.out)} had no votes to transfer. `;
    const ending = out === undefined ?
      `${letter(winner)} wins with ${end.round[winner]} of ${active} votes.` + (k ? "" : " No transfer is needed.") :
      `${letter(out)} has the fewest votes and drops out.`;
    steps.push([`RCV-IRV · Round ${k + 1}`, intro + ending]);
  });
  return steps;
}

function ballotNote(x, i) {
  const {steps, order} = traceBallot(x, i), row = x.profile.rows[i], [a, b] = x.result.finalists;
  const side = row[a] === row[b] ? "equal support" : `a vote for ${letter(row[a] > row[b] ? a : b)}`;
  const moves = steps.map(({to, skipped}, k) => {
    if (!k) return letter(to);
    if (steps[k - 1].to === to) return "";
    return (skipped.length ? ` → skips ${skipped.map(letter).join(", ")}` : "") + " → " + letter(to);
  }).join("");
  return `Ballot ${i+1} gives ${letter(a)} ${row[a]} and ${letter(b)} ${row[b]} stars, so the runoff records ${side}. ` +
    `Its ranking is ${order.map(letter).join(" > ")}. RCV-IRV counts it for ${moves}.`;
}

export function mountReplay(root, x, download) {
  const steps = captions(x), last = steps.length - 1;
  const chart = diagrams(x), wide = chart.width > 344;
  root.innerHTML = `<div class="playbar">
    <button type="button" class="play primary">▶ Play</button>
    <button type="button" class="back" aria-label="Previous step">←</button>
    <span class="position"></span>
    <button type="button" class="forward" aria-label="Next step">→</button>
    <button type="button" class="finish">Show all</button>
    ${download ? '<button type="button" class="export">Save diagram</button>' : ""}
    </div>
    <div class="pictures${wide ? " long" : ""}">
      <div>${chart.star}</div>
      <div class="bands" ${wide ? 'tabindex="0" role="region" aria-label="Scroll across RCV-IRV rounds"' : ""}>${chart.irv}</div>
      ${wide ? '<small>Scroll sideways to follow the rounds on narrow screens. The saved diagram shows all rounds.</small>' : ""}
    </div>
    <div class="scene" aria-live="polite" aria-atomic="true"><strong></strong> <span></span></div>
    <details class="one-vote"><summary>Follow one ballot through both counts</summary>
      <label>Ballot <select></select></label><span aria-live="polite"></span>
    </details>`;
  const get = selector => root.querySelector(selector);
  const picker = get("select"), rows = x.profile.rows;
  const paths = rows.map((_, i) => traceBallot(x, i).steps);
  const skips = paths.findIndex(seq => seq.some(s => s.skipped.length));
  picker.replaceChildren(...rows.map((_, i) => new Option(i + 1, i)));
  picker.selectedIndex = skips < 0 ? Math.max(0, paths.findIndex(seq => seq[0].to !== seq.at(-1).to)) : skips;
  picker.onchange = () => { get(".one-vote span").textContent = ballotNote(x, picker.selectedIndex); };
  picker.onchange();
  let index = last, playing = false, timer;
  const play = get(".play"), back = get(".back"), next = get(".forward"), finish = get(".finish");
  function buttons() {
    play.textContent = playing ? "Ⅱ Pause" : index === last || !index ? "▶ Play" : "▶ Resume";
    back.disabled = index === 0;
    next.disabled = finish.disabled = index === last;
    get(".position").textContent = `${index + 1} / ${steps.length}`;
  }
  function stop() {
    clearTimeout(timer);
    playing = false;
    buttons();
  }
  function show(i, animate = false) {
    index = i;
    root.querySelectorAll("[data-step]").forEach(part => {
      const stage = +part.dataset.step;
      part.classList.toggle("waiting", stage > i);
      part.classList.toggle("entering", animate && stage === i);
    });
    get(".scene strong").textContent = steps[i][0] + "  ";
    get(".scene span").textContent = steps[i][1];
    const bands = get(".bands"), svg = bands.firstElementChild;
    if (wide && bands.clientWidth && i >= 3)
      bands.scrollLeft = (svg.getBoundingClientRect().width - bands.clientWidth) * (i - 3) / (last - 3);
    buttons();
  }
  function tick() {
    if (!root.isConnected || document.hidden) { stop(); return; }
    show(index === last ? 0 : index + 1, true);
    if (index === last) stop();
    else timer = setTimeout(tick, 3300);
  }
  play.onclick = () => {
    if (playing) { stop(); return; }
    playing = true;
    tick();
  };
  back.onclick = () => { stop(); show(index - 1); };
  next.onclick = () => { stop(); show(index + 1, true); };
  finish.onclick = () => { stop(); show(last); };
  if (download) get(".export").onclick = () => download(illustration(x),
    `${x.plan.model}-${x.plan.candidates}-${x.plan.voters}-${x.trial}.svg`);
  show(last);
  return { stop };
}
