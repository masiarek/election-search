// One Web Worker runs its own copy of the simulator, so a run can use several cores
// and the page stays responsive. simulator.js sends the compiled module once, then
// one request per chunk of trials.
import { engine } from "./engine.mjs";

let call;
self.onmessage = async ({ data }) => {
  if (data.module) {
    call = await engine(data.module);
    self.postMessage({ ready: true });
    return;
  }
  try {
    self.postMessage({ id: data.id, reply: call(data.request) });
  } catch (e) {
    self.postMessage({ id: data.id, error: e.message });
  }
};
