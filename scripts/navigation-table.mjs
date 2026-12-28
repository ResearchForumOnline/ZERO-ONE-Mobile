// WebViews can navigate without BigInt, an installed compiler or async imports.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const [mode, compiler = "zmath"] = process.argv.slice(2);
assert.ok(mode === "--write" || mode === "--check");
const out = new URL("../src/lib/navigation-table.ts", import.meta.url);
const temp = mkdtempSync(join(tmpdir(), "mobile-navigation-"));
try {
  const js = join(temp, "navigation.mjs");
  execFileSync(compiler, ["emit-host", "zmath/navigation.zm", "-o", js], { cwd: root });
  const { zmathNumber: run } = await import(pathToFileURL(js));
  function table(op, name, count = 128) {
    const values = Array.from({length: count}, (_, mask) => run(op, mask));
    assert.ok(values.every(x => Number.isInteger(x) && x >= 0 && x <= 11));
    const rows = Array.from({length: count / 16}, (_, row) => "  " + values.slice(row*16, row*16+16).join(", ") + ",");
    return "export const " + name + " = new Uint8Array([\n" + rows.join("\n") + "\n]);\n";
  }
  const source = "// Generated from zmath/navigation.zm by scripts/navigation-table.mjs.\n" +
    "export const exitDelayMs = " + run("exit_delay_ms") + ";\n" +
    table("dismiss", "visibleLayer") + table("leave", "backRoute") +
    table("probe_status", "probeStatus", 16);
  if (mode === "--write") writeFileSync(out, source);
  else assert.equal(readFileSync(out, "utf8").replace(/\r\n/g, "\n"), source);
  console.log("Verified 256 hardware and keyboard transitions and 16 service summaries from ZMath.");
} finally {
  rmSync(temp, {recursive: true, force: true});
}
