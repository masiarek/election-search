// Optional independent recount, kept off the main thread. Load only public
// program files. The election stays in the worker's in-memory filesystem.
const runtime = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const library = "https://raw.githubusercontent.com/masiarek/star-voting-library/f6e6993bc7d3c22493e06c96930e737b0253a97a/STARVote_LH_tabulation_engine/";
const files = {
  "starvote/__init__.py": "deea6d5b9418a62bf0e27f07c35f28428ccf74564d62a6fdca5e10418d2d4906",
  "starvote_larry_hastings.py": "5bad3d73c827df7cba6a78bebc7b57b6ffaac96d6de1b1b0a05bb539d74f5917",
};
async function load() {
  importScripts(runtime + "pyodide.js");
  const py = await loadPyodide({ indexURL: runtime });
  py.FS.mkdirTree("/engine/starvote");
  await Promise.all([py.loadPackage("pyyaml"), ...Object.entries(files).map(async ([path, expected]) => {
    const response = await fetch(library + path, { referrerPolicy: "no-referrer" });
    if (!response.ok) throw new Error("Could not load " + path);
    const source = await response.arrayBuffer();
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", source));
    if (Array.from(hash, n => n.toString(16).padStart(2, "0")).join("") !== expected)
      throw new Error("Unexpected Library source for " + path);
    py.FS.writeFile("/engine/" + path, new Uint8Array(source));
  })]);
  py.runPython(`
from pathlib import Path
import contextlib, io, runpy, sys, tempfile
sys.path.insert(0, "/engine")
def recount(yaml):
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp) / "cases"
        folder.mkdir()
        path = folder / "trial.yaml"
        path.write_text(yaml)
        sys.argv = ["/engine/starvote_larry_hastings.py", str(path)]
        with contextlib.redirect_stdout(io.StringIO()):
            try:
                runpy.run_path(sys.argv[0], run_name="__main__")
            except SystemExit as e:
                if e.code:
                    raise
        report = (folder / "cases_tabulated/trial_tabulated.txt").read_text()
        # Keep the engine's STAR section. Its optional derived methods have
        # different tie policies. Election Search supplies the ranked counts.
        return report[report.index("--- STAR Voting Method (single winner) ---"):].strip()
`);
  return py.globals.get("recount");
}

let ready;
self.onmessage = async ({ data: { id, yaml } }) => {
  try {
    ready ??= load();
    const count = await ready;
    self.postMessage({ id, text: count(yaml) });
  } catch (error) {
    console.error(error);
    self.postMessage({ id, error: true });
  }
};
