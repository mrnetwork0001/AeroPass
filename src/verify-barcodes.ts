/**
 * Decodes the boarding-pass barcode in every rendered PNG with ZXing (zxing-wasm), a decoder
 * independent of the bwip-js encoder, and checks it equals that flight's IATA BCBP string.
 * Exits non-zero if any image has no barcode or the wrong data.
 *
 * Covers the Canvas cards and the README screenshots of both flights.
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { prepareZXingModule, readBarcodes } from "zxing-wasm/reader";
import { selectScenario, type ScenarioId } from "./data";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Load ZXing's WebAssembly from node_modules instead of its default CDN, so this runs offline.
const wasmPath = createRequire(import.meta.url).resolve("zxing-wasm/reader/zxing_reader.wasm");
await prepareZXingModule({
  overrides: { wasmBinary: (await readFile(wasmPath)).buffer as ArrayBuffer },
  fireImmediately: true,
});

const checks: Array<{ file: string; scenario: ScenarioId }> = [
  { file: "out/boarding-route-card.png", scenario: "zrh-hnd" },
  { file: "docs/screenshots/page-full.png", scenario: "zrh-hnd" },
  { file: "docs/screenshots/hero-composite.png", scenario: "zrh-hnd" },
  { file: "out/scenarios/zrh-jfk/boarding-route-card.png", scenario: "zrh-jfk" },
  { file: "docs/screenshots/zrh-jfk/page-full.png", scenario: "zrh-jfk" },
];

let failures = 0;
for (const { file, scenario } of checks) {
  const expected = selectScenario(scenario).bcbpPayload;
  const results = await readBarcodes(new Uint8Array(await readFile(join(root, file))), {
    formats: ["Aztec"],
    tryHarder: true,
  });
  const ok = results.some((r) => r.text === expected);
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} ${file}: ${results.length} Aztec found${ok ? ", matches " + scenario + " BCBP" : ""}`);
}
console.log(`\n=== BARCODES: ${checks.length - failures}/${checks.length} decode to the expected BCBP string ===`);
if (failures) process.exitCode = 1;
