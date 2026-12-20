// Draw the STAR card for one fixed election, such as a STAR Voting Library case.
//   node tools/star_card.mjs <case.yaml> <out.svg> [path/to/election-search]
// The Rust count decides every number. The card prints them all, with names.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { starCard } from "../web/graphics.mjs";

const [input, output, binary = "target/release/election-search"] = process.argv.slice(2);
if (!input || !output) throw new Error("Usage: node tools/star_card.mjs <case.yaml> <out.svg> [binary]");

// Read the two fields this needs from the Library's case YAML: the title and the
// ballots block (a names row, then one row of 0–5 scores per voter, "N ×" repeats it).
const yaml = readFileSync(input, "utf8");
const field = key => yaml.match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1].trim().replace(/^["']|["']$/g, "");
const block = yaml.split(/^ballots:\s*\|-?\s*$/m)[1];
if (!block) throw new Error(`${input} has no ballots block`);
const lines = [];
for (const line of block.split("\n")) {
  if (line.trim() === "") continue;
  if (!/^\s/.test(line)) break;
  lines.push(line.trim());
}
const names = lines[0].split(",").map(s => s.trim());
const rows = [];
for (const line of lines.slice(1)) {
  const [, times = "1", scores] = line.match(/^(?:(\d+)\s*[×x]\s*)?(.*)$/);
  const row = scores.split(",").map(v => v.trim() === "" ? 0 : Number(v));
  if (row.length !== names.length || row.some(v => !Number.isInteger(v) || v < 0 || v > 5))
    throw new Error(`Not a row of ${names.length} scores from 0 to 5: ${line}`);
  for (let k = 0; k < Number(times); k++) rows.push(row);
}

const dir = mkdtempSync(join(tmpdir(), "star-card-"));
let result;
try {
  const profile = join(dir, "profile.json");
  writeFileSync(profile, JSON.stringify({ candidates: names.length, kind: "scores", rows }));
  result = JSON.parse(execFileSync(binary, ["count", "--json", profile], { encoding: "utf8" }));
} finally {
  rmSync(dir, { recursive: true });
}

const id = field("bv_test_id") ?? "";
const short = (field("election_title") ?? "").split(" — ").at(-1).split(" · ")[0];
const caption = [short, `${rows.length} ballots`].filter(Boolean).join("  ·  ");
writeFileSync(output, starCard({ profile: { rows }, result, names }, caption, id));
console.log(`${output}: ${names.map((n, i) => n + " " + result.stars[i]).join(", ")}`);
