// Run the Rust simulator, compiled to WebAssembly, from JavaScript.
// The website and tools/check_wasm.mjs share this file, so the browser's
// totals are the ones the cross-check compares with the command-line client.
export const METHODS = ["STAR", "RCV-IRV", "Ranked Robin", "Approval", "Plurality"];
const FLAGS = ["star", "rcv-irv", "rr", "approval", "plurality"];

/** Instantiate the module and return call(request) → reply object. */
export async function engine(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const w = instance.exports, encoder = new TextEncoder(), decoder = new TextDecoder();
  return request => {
    const input = encoder.encode(JSON.stringify(request));
    const ptr = w.reserve(input.length) >>> 0;
    if (!ptr) throw new Error("The simulator could not reserve memory for this run.");
    let len;
    try {
      new Uint8Array(w.memory.buffer, ptr, input.length).set(input);
      len = w.call(ptr, input.length) >>> 0;
    } finally {
      w.release(ptr, input.length);
    }
    const reply = JSON.parse(decoder.decode(new Uint8Array(w.memory.buffer, w.reply() >>> 0, len)));
    if (reply.error) throw new Error(reply.error);
    return reply;
  };
}

/** Judge all trials of a plan in chunks. Yields the running totals after each chunk. */
export function* simulate(call, plan, chunk = 250) {
  const total = { plan, hits: 0, eligible: 0, done: 0, reasons: {}, examples: [] };
  for (let start = 1; start <= plan.trials; start += chunk) {
    const end = Math.min(plan.trials, start + chunk - 1);
    const r = call({ op: "trials", plan, start, end });
    total.plan = r.plan;
    total.hits += r.hits;
    total.eligible += r.eligible;
    total.done = end;
    for (const [why, n] of Object.entries(r.reasons)) total.reasons[why] = (total.reasons[why] || 0) + n;
    for (const id of r.examples) if (total.examples.length < 3) total.examples.push(id);
    yield total;
  }
}

/** 95% Wilson score interval as fractions, or null without eligible trials. */
export function wilson(hits, n, z = 1.959963984540054) {
  if (!n) return null;
  const p = hits / n, d = 1 + z * z / n;
  const center = (p + z * z / (2 * n)) / d;
  const half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [Math.max(0, center - half), Math.min(1, center + half)];
}

/** Which methods a question uses: [first, second] or fewer. */
export function methodsUsed(plan) {
  if (plan.event === "reversal") return [0];
  if (plan.event === "upward" || plan.event === "downward") return [1];
  return plan.event === "different" ? plan.pair : [plan.pair[0]];
}

/** Command-line arguments that reproduce the plan's selected rate. */
export function cliArgs(plan) {
  const args = ["simulate", "--model", plan.model, "--candidates", plan.candidates, "--voters", plan.voters,
    "--trials", plan.trials, "--seed", plan.seed, "--event", plan.event];
  const used = methodsUsed(plan);
  if (!["reversal", "upward", "downward"].includes(plan.event)) args.push("--method", FLAGS[plan.pair[0]]);
  if (plan.event === "different") args.push("--against", FLAGS[plan.pair[1]]);
  if (plan.cutoff !== 3 || used.includes(3)) args.push("--cutoff", plan.cutoff);
  if (plan.no_tiebreaks) args.push("--no-tiebreaks");
  return args.map(String);
}
