// One set of drawings for the live player, the SVG download and the saved cases.
// Each visible step comes from the matching Rust count. No simulated transfers.
import { irvRounds, letter, winnerNotes } from "./reports.mjs";

const colors = ["#08776f", "#be4928", "#6650ac", "#2560a4", "#8d5413",
  "#8d3877", "#446a29", "#a03151", "#306571", "#655348"];
const ink = "#172f36", muted = "#4b6468", line = "#dae5e2";
const color = i => colors[i % colors.length];
const w = 344;
const num = v => Math.round(v * 100) / 100;
const xml = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const text = (x, y, str, size = 14, fill = ink, weight = 600, anchor = "start") =>
  `<text x="${num(x)}" y="${num(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${xml(str)}</text>`;
const rect = (x, y, width, height, fill, radius = 0, opacity = 1) =>
  `<rect x="${num(x)}" y="${num(y)}" width="${num(width)}" height="${num(height)}" rx="${radius}" fill="${fill}" opacity="${opacity}"/>`;
const step = (i, contents, effect = "appear", delay = 0) =>
  `<g data-step="${i}" class="${effect}" style="animation-delay:${delay}ms">${contents}</g>`;
// Rough Arial bold width, enough to keep labels and badges from overlapping.
const wide = (str, size) => String(str).length * size * .6;
// Letters by default. A Library case passes names, so the card reads "Vanilla wins".
const nameOf = x => i => x.names ? x.names[i] : letter(i);
const star = '<path fill="#f6c452" d="M29 14l3.7 7.6 8.4 1.2-6.1 5.9 1.5 8.3-7.5-4-7.5 4 1.5-8.3-6.1-5.9 8.4-1.2Z"/>';
const flow = '<path fill="none" stroke="#99e6d5" stroke-width="4" d="M18 19C30 19 29 33 41 33M18 29C30 29 29 19 41 19"/>';
function card(width, h, method, winner, last, name = letter(winner)) {
  const badge = Math.max(92, Math.ceil(wide(name + " wins", 16)) + 26);
  return rect(0, 0, width, h, "#f7faf8", 13) +
    rect(0, 0, width, 52, ink, 13) + rect(0, 32, width, 20, ink) +
    (method === "STAR" ? star : flow) + text(52, 33, method, 20, "#fff", 700) +
    step(last, rect(width - 17 - badge, 11, badge, 30, "#fff", 15) +
      text(width - 17 - badge / 2, 31, name + " wins", 16, color(winner), 700, "middle"));
}

function scoreChart(x, h) {
  const { result: r, profile: {rows} } = x;
  const [a, b] = r.finalists, [left, right, equal] = r.runoff;
  const name = nameOf(x), names = r.stars.map((_, i) => name(i));
  // Tiles show initials when names are given and every initial is different.
  const initials = names.map(s => s[0]), tag = x.names && new Set(initials).size === names.length ?
    i => initials[i] : letter;
  const left0 = x.names ? 19 + Math.ceil(Math.max(...names.map(s => wide(s, 16)))) + 10 : 43;
  const bar = 261 - left0, extra = x.names ? 22 : 0;
  const n = rows.length, small = n <= 17, scale = bar / Math.max(1, ...r.stars);
  let body = card(w, h, "STAR", r.decisions[0].winner, 2, name(r.decisions[0].winner));
  body += text(18, 78, "Total stars", 15) +
    step(1, text(325, 78, `${name(a)} and ${name(b)} advance`, 13, muted, 600, "end"));
  // Bar length is total stars. Each portion comes from one voter in input order.
  const sorted = r.stars.map((_, i) => i).sort((i, j) => r.stars[j] - r.stars[i]);
  sorted.forEach((i, k) => {
    const y = 92 + k * 31;
    body += text(19, y + 14, name(i), 16, color(i), 700);
    body += rect(left0, y, bar, 17, "#e5edeb", 3);
    let start = left0;
    if (small) rows.forEach((row, j) => {
      const length = row[i] * scale;
      if (!length) return;
      body += step(0, rect(start, y, length - 1, 17, color(i), 2, .96), "grow", j * 48);
      start += length;
    });
    else body += step(0, rect(left0, y, r.stars[i] * scale, 17, color(i), 3), "grow", k * 38);
    body += step(0, text(298, y + 14, r.stars[i], 16, ink, 700, "end"));
    if (i === a || i === b) body += step(1,
      `<path d="M309 ${y + 9}l5 5 10-12" fill="none" stroke="#086857" stroke-width="2.5"/>`);
  });
  const y = h - 105 - extra;
  body += rect(18, y, 308, 1, line) + text(18, y + 24, "Automatic runoff", 15);
  if (r.decisions[0].tiebreaks.length)
    body += step(2, text(326, y + 24, "Tiebreak used", 13, "#924218", 600, "end"));
  if (small) {
    const slot = 308 / n;
    // A named card sorts the tiles (first finalist, equal, second finalist) so each
    // count sits under its own tiles. The simulator keeps voter order for its replay.
    const side = row => row[a] === row[b] ? 1 : row[a] > row[b] ? 0 : 2;
    const tiles = x.names ? [...rows].sort((p, q) => side(p) - side(q)) : rows;
    tiles.forEach((row, j) => {
      const vote = row[a] === row[b] ? null : row[a] > row[b] ? a : b;
      const start = 18 + slot * j;
      body += step(2, rect(start + 1, y + 35, slot - 2, 30, vote === null ? "#d9e2e3" : color(vote), 5) +
        text(start + slot / 2, y + 55, vote === null ? "=" : tag(vote), n > 11 ? 12 : 15,
          vote === null ? ink : "white", 700, "middle"), "appear", j * 62);
    });
  } else {
    let start = 18;
    for (const [count, fill] of [[left, color(a)], [equal, "#d9e2e3"], [right, color(b)]]) {
      body += step(2, rect(start, y + 35, 308 * count / n, 30, fill), "grow");
      start += 308 * count / n;
    }
  }
  if (x.names) {
    // Print the counts and the share of voters with a preference: nothing hides behind a hover.
    const pref = left + right, pct = v => pref ? +(100 * v / pref).toFixed(1) + "%" : "–";
    return body + step(2, text(18, y + 88, `${name(a)}  ${left} · ${pct(left)}`, 15, color(a), 700) +
      text(326, y + 88, `${name(b)}  ${right} · ${pct(right)}`, 15, color(b), 700, "end") +
      text(18, y + 110, `Equal support  ${equal}  ·  ${pref} with a preference`, 14, muted, 500));
  }
  return body + step(2, text(18, y + 88, `${letter(a)}  ${left}`, 16, color(a), 700) +
    text(105, y + 88, `${letter(b)}  ${right}`, 16, color(b), 700) +
    text(326, y + 88, `Equal support  ${equal}`, 14, muted, 500, "end"));
}

// Preserve one scale across all columns. Leave room between bands for the
// labels of candidates with few or no first choices. A zero has no ribbon.
function transferChart(x, rounds, width, h) {
  const n = x.profile.rows.length, threshold = Math.floor(n / 2) + 1;
  const winner = x.result.decisions[1].winner, last = rounds.length - 1;
  let body = card(width, h, "RCV-IRV", winner, last + 3);
  if (!last) {
    body += text(18, 78, "First choices", 15) + text(326, 78, `${threshold} needed`, 13, muted, 600, "end");
    rounds[0].round.forEach((v, i) => {
      const y = 92 + i * 31;
      body += step(3, text(19, y + 14, letter(i), 16, color(i), 700) +
        rect(43, y, 248, 17, "#e5edeb", 3) + rect(43, y, 248 * v / n, 17, color(i), 3) +
        text(324, y + 14, v, 16, ink, 700, "end"), "grow", i * 45);
    });
    body += step(3, rect(43 + 248 * threshold / n - 1, 86, 2, rounds[0].live.length * 31, ink, 0, .57) +
      rect(18, h - 105, 308, 1, line) + text(18, h - 78, "First-round majority", 15) +
      text(18, h - 48, `${letter(winner)} takes ${rounds[0].round[winner]} of ${n} votes.`, 18, color(winner), 700) +
      text(18, h - 20, "No transfers needed.", 14, muted, 500));
    return body;
  }
  const gap = 24, space = h - 139;
  const unit = (space - gap * (rounds[0].live.length - 1)) / n;
  const columns = rounds.map(({round, live}, k) => {
    let top = 104 + gap * k / 2;
    const left = 55 + (width - 120) * k / last;
    const nodes = [];
    for (const i of live) {
      const length = unit * round[i];
      nodes[i] = { top, length, left };
      top += length + gap;
    }
    return nodes;
  });
  // Place each incoming slice next to the retained votes at the destination.
  // Walk top to bottom at both ends to keep bands from crossing needlessly.
  for (let k = 0; k < last; k++) {
    const { live, round, out, transfers } = rounds[k], into = new Map();
    for (const i of live) {
      const { left, top } = columns[k][i];
      let a = top;
      for (const [j, count] of i === out ? transfers : [[i, round[i]]]) {
        if (!count) continue;
        const target = columns[k + 1][j], b = into.get(j) ?? target.top;
        const l = num(left + 10), r = num(target.left), mid = num((l + r) / 2);
        const size = unit * count, f = num(a), t = num(b), u = num(a + size), v = num(b + size);
        const d = `M${l} ${f}C${mid} ${f} ${mid} ${t} ${r} ${t}V${v}C${mid} ${v} ${mid} ${u} ${l} ${u}Z`;
        body += step(k + 4, `<path d="${d}" fill="${color(i)}" opacity="${i === out ? .72 : .21}"><title>${letter(i)} to ${letter(j)} · ${count}</title></path>`, "sweep");
        a += size;
        into.set(j, b + size);
      }
    }
  }
  rounds.forEach(({ live, round, out }, k) => {
    const left = columns[k][live[0]].left;
    let nodes = "";
    for (const i of live) {
      const {top, length} = columns[k][i], y = top + length / 2;
      if (length) nodes += rect(left, top, 10, length, color(i), 1);
      const label = `${letter(i)} ${round[i]}`;
      if (!k || k === last) {
        nodes += text(left + (k ? 17 : -6), y + 5, label, 15, color(i), 700, k ? "start" : "end");
      } else {
        nodes += rect(left - 15, y - 10, 40, 20, "#fff", 4) + text(left + 5, y + 5, label, 14, color(i), 700, "middle");
      }
    }
    body += text(left + 5, 78, `Round ${k + 1}`, 14, muted, 600, "middle");
    body += step(k + 3, nodes + text(left + 5, h - 16,
      out === undefined ? `${letter(winner)} wins` : `${letter(out)} out`, 14, out === undefined ? color(winner) : muted, 700, "middle"),
      "appear", k ? 420 : 0);
  });
  return body;
}

export function diagrams(x) {
  const rounds = irvRounds(x);
  const h = 297 + (x.result.stars.length - 3) * 31;
  const width = Math.max(w, 120 + (rounds.length - 1) * 106);
  const notes = winnerNotes(x.result);
  const wrap = (title, width, contents) => `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" font-family="Arial, sans-serif"><title>${title}</title>${contents}</svg>`;
  const transfers = rounds.map(({ out, transfers }) => out === undefined ? "" :
    `${letter(out)} out. ${transfers.map(([i,v]) => v + " to " + letter(i)).join(", ") || "No transfers"}. `).join("");
  const scores = x.result.stars.map((v, i) => letter(i) + " " + v).join(", ");
  return {
    star: wrap(`STAR. Total stars ${scores}. ${notes[0]}`, w, scoreChart(x, h)),
    irv: wrap(`RCV-IRV. ${transfers}${letter(x.result.decisions[1].winner)} wins. ${notes[1]}`, width, transferChart(x, rounds, width, h)),
    width, height: h,
  };
}

export function illustration(x) {
  const {star, irv, width, height} = diagrams(x);
  const total = w + width + 52;
  const rule = { "left-to-right": "Ties left to right", "seeded-stars": "Seeded ties", "strict-stars": "Distinct stars", spatial: "Voters on a line", clustered: "Voters in groups on a map", map: "Voters in one group on a map" }[x.plan.model];
  const caption = `Trial ${x.trial}  ·  ${x.profile.rows.length} voters  ·  ${rule}  ·  Seed ${x.plan.seed}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${height + 72}" width="${total}" height="${height + 72}" font-family="Arial, sans-serif" role="img">
<title>${caption} · STAR and RCV-IRV</title>
${rect(0, 0, total, height + 72, "#e8f0ee", 15)}
${text(19, 33, caption, 15, ink, 600)}
${text(total - 20, 33, "Election Search  /  Synthetic", 13, muted, 600, "end")}
<g transform="translate(18 52)">${star}</g>
<g transform="translate(${w + 34} 52)">${irv}</g>
</svg>\n`;
}

// The STAR half of the card on its own, for a fixed election such as a Library case.
// x needs profile.rows, result (stars, finalists, runoff, decisions) and optional names.
export function starCard(x, caption = "", source = "") {
  if (x.result.decisions[0].winner == null || !x.result.finalists || !x.result.runoff)
    throw new Error("STAR is unresolved. A winner card requires two finalists and a decided runoff.");
  const r = x.result, name = nameOf(x), [a, b] = r.finalists, [left, right, equal] = r.runoff;
  const h = 297 + (r.stars.length - 3) * 31 + (x.names ? 22 : 0), total = w + 36;
  // Leave room for the BV number on the first line. Preserve the short-card layout.
  const lines = [caption], available = total - 50 - wide(source, 13);
  if (wide(caption, 15) > available) {
    lines[0] = "";
    for (const word of caption.split(/\s+(?!ballots$)/)) {
      const next = (lines.at(-1) + " " + word).trim();
      if (lines.at(-1) && wide(next, 15) > (lines.length === 1 ? available : total - 40)) lines.push(word);
      else lines[lines.length - 1] = next;
    }
  }
  const y = 52 + 20 * (lines.length - 1), height = y + h + 20;
  const winner = name(r.decisions[0].winner);
  const title = xml(`STAR. Total stars ${r.stars.map((v, i) => name(i) + " " + v).join(", ")}. ` +
    `${name(a)} and ${name(b)} advance. Runoff ${name(a)} ${left}, ${name(b)} ${right}, equal support ${equal}. ${winner} wins.`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${height}" width="${total}" height="${height}" font-family="Arial, sans-serif" role="img" aria-label="${title}">
<title>${title}</title>
${rect(0, 0, total, height, "#e8f0ee", 15)}
${lines.map((line, i) => text(19, 33 + 20 * i, line, 15, ink, 600)).join("")}
${text(total - 20, 33, source, 13, muted, 600, "end")}
<g transform="translate(18 ${y})">${scoreChart(x, h)}</g>
</svg>\n`;
}
