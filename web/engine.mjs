// Run the Rust simulator, compiled to WebAssembly, from JavaScript.
// The website and tools/check_wasm.mjs share this file, so the browser's
// totals are the ones the cross-check compares with the command-line client.
export const METHODS = ["STAR", "RCV-IRV", "Ranked Robin", "Approval", "Plurality"];
const FLAGS = ["star", "rcv-irv", "rr", "approval", "plurality"];

/** Instantiate the module (bytes or a compiled WebAssembly.Module) and return call(request) → reply object. */
export async function engine(source) {
  const made = await WebAssembly.instantiate(source, {});
  const instance = made.instance ?? made;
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

/** Add one chunk's reply to the running totals. Chunks must be added in trial order. */
function add(total, r, end) {
  total.plan = r.plan;
  total.hits += r.hits;
  total.eligible += r.eligible;
  total.done = end;
  for (const [why, n] of Object.entries(r.reasons)) total.reasons[why] = (total.reasons[why] || 0) + n;
  for (const id of r.examples) if (total.examples.length < 3) total.examples.push(id);
}

const request = (plan, i, chunk) => {
  const start = 1 + i * chunk;
  return { op: "trials", plan, start, end: Math.min(plan.trials, start + chunk - 1) };
};

/** Judge all trials of a plan in chunks. Yields the running totals after each chunk. */
export function* simulate(call, plan, chunk = 250) {
  const total = { plan, hits: 0, eligible: 0, done: 0, reasons: {}, examples: [] };
  for (let i = 0; i * chunk < plan.trials; i++) {
    const r = request(plan, i, chunk);
    add(total, call(r), r.end);
    yield total;
  }
}

/**
 * The same totals as simulate(), from chunks judged at the same time by several async
 * calls, one per Web Worker. Each idle call takes the next chunk; replies are added in
 * trial order, so every total yielded here equals the one simulate() yields at that point.
 */
export async function* simulateParallel(calls, plan, chunk = 250) {
  const total = { plan, hits: 0, eligible: 0, done: 0, reasons: {}, examples: [] };
  const count = Math.ceil(plan.trials / chunk), replies = [], idle = [...calls];
  let sent = 0, stopped = false;
  const send = () => {
    while (!stopped && idle.length && sent < count) {
      const i = sent++, call = idle.pop(), free = () => { idle.push(call); send(); };
      replies[i] = call(request(plan, i, chunk));
      replies[i].then(free, () => { stopped = true; });
    }
  };
  try {
    send();
    for (let i = 0; i < count; i++) {
      add(total, await replies[i], request(plan, i, chunk).end);
      yield total;
    }
  } finally {
    stopped = true; // A reader who changes the form stops the run; no new chunks go out.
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

/** Method IDs in the question, in the order used for exclusions. */
export function methodsUsed(plan) {
  if (plan.event === "three-winners") return [0, 1, 2];
  if (plan.event === "reversal") return [0];
  if (plan.event === "upward" || plan.event === "downward") return [1];
  return plan.event === "different" ? plan.pair : [plan.pair[0]];
}

/** Command-line arguments that reproduce the plan's selected rate. */
export function cliArgs(plan) {
  const args = ["simulate", "--model", plan.model, "--candidates", plan.candidates, "--voters", plan.voters,
    "--trials", plan.trials, "--seed", plan.seed, "--event", plan.event];
  const used = methodsUsed(plan);
  if (!["three-winners", "reversal", "upward", "downward"].includes(plan.event)) args.push("--method", FLAGS[plan.pair[0]]);
  if (plan.event === "different") args.push("--against", FLAGS[plan.pair[1]]);
  if (plan.cutoff !== 3 || used.includes(3)) args.push("--cutoff", plan.cutoff);
  if (plan.no_tiebreaks) args.push("--no-tiebreaks");
  return args.map(String);
}
