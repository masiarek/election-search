// Compact same-origin player for the STAR Voting Library reporting guide.
import { engine } from "./engine.mjs";
import { searchPlan, findNext, pairParams, comparison } from "./reports.mjs";
import { mountReplay } from "./replay.mjs";

const el = s => document.querySelector(s);
const plan = searchPlan("star-irv", "3-5");
const frame = window.frameElement;
if (frame) {
  new ResizeObserver(() => {
    frame.style.height = Math.ceil(el("main").getBoundingClientRect().height) + 2 + "px";
  }).observe(el("main"));
}

try {
  const call = await engine(await (await fetch(new URL("simulator.wasm", import.meta.url))).arrayBuffer());
  let player;
  function show(start) {
    for (const {found: x} of findNext(call, plan, start, {pairOnly: true, limit: 1024})) {
      if (!x) continue;
      player?.stop();
      const url = "star-irv.html?" + pairParams(plan, x.trial);
      el("strong").textContent = `Trial ${x.trial} · Five synthetic voters`;
      el("#trial").textContent = "Trial " + x.trial;
      el("#trial").href = url + "#replay";
      el("#full").href = [3, 5, 8, 45, 182].includes(x.trial) ?
        `comparisons/strict-stars-3-5-${x.trial}_tabulated.txt` : url + "#tabulation";
      player = mountReplay(el(".replay"), x);
      el("#why").textContent = comparison(x);
      el("#restart").hidden = x.trial === 3;
      el("#another").onclick = () => show(x.trial + 1);
      el("#another").disabled = false;
      return;
    }
    el("strong").textContent = "No further match in this search.";
    el("#another").disabled = true;
  }
  el("#restart").onclick = () => show(1);
  show(1);
} catch {
  el("strong").textContent = "Replay unavailable. Open the trial or saved report below.";
}
