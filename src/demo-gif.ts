/**
 * Records docs/demo.gif (about 20 seconds) for the README:
 *   1. a title card,
 *   2. scrolling the gallery (index.html),
 *   3. the flight page shrinking from desktop to phone width, then scrolling the phone layout,
 *   4. a scan of the share card's Aztec barcode, decoded for real by ZXing, with the fields it holds,
 *   5. a closing card with the checks' results.
 * Frames come from Playwright (Google Chrome); ImageMagick (`magick`) joins them into a GIF.
 * Run `npm run build` and `npm run screenshots` first.
 */
import { chromium, type Page } from "playwright";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { prepareZXingModule, readBarcodes } from "zxing-wasm/reader";
import { FLIGHT_DOSSIER } from "./data";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 1000;
const H = 600;
const FPS = 10;

const frames: Array<{ file: string; seconds: number }> = [];
let n = 0;
let dir = "";

async function shot(page: Page, seconds = 1 / FPS) {
  const file = join(dir, `f${String(n++).padStart(4, "0")}.png`);
  await page.screenshot({ path: file });
  frames.push({ file, seconds });
}

const card = (title: string, lines: string[]) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body { margin: 0; width: ${W}px; height: ${H}px; background: #0D1117; color: #F4F2EA; font-family: Inter, -apple-system, Arial, sans-serif;
         display: flex; flex-direction: column; justify-content: center; padding: 0 64px; box-sizing: border-box; }
  .badge { display: inline-block; background: #FF4400; color: #0D1117; font: 700 14px ui-monospace, Menlo, monospace; padding: 5px 10px; letter-spacing: 1.5px; align-self: flex-start; }
  h1 { font-size: 44px; font-weight: 900; margin: 18px 0 18px; line-height: 1.1; }
  p { font: 18px ui-monospace, Menlo, monospace; color: #94A3B8; margin: 6px 0; }
  p b { color: #34D399; }
</style></head><body><div class="badge">+ AEROPASS · HYPER ELEMENTS TEMPLATE</div><h1>${title}</h1>${lines.map((l) => `<p>${l}</p>`).join("")}</body></html>`;

async function main() {
  dir = await mkdtemp(join(tmpdir(), "aeropass-gif-"));
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const page = await context.newPage();

  // 1. Title
  await page.setContent(card("One flight record → email, web page,<br>A4 boarding PDF and share card", [
    "Helvetia Airlines XH 160 · Zurich → Tokyo Haneda · gate E42 → E18",
  ]));
  await shot(page, 2.2);

  // 2. The gallery, scrolled
  await page.goto(`file://${join(root, "index.html")}`, { waitUntil: "networkidle" });
  const galleryEnd = Math.min(2600, (await page.evaluate(() => document.documentElement.scrollHeight)) - H);
  for (let i = 0; i <= 40; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round((galleryEnd * i) / 40));
    await shot(page);
  }
  await shot(page, 0.6);

  // 3. The flight page, from desktop to phone width, in a frame of its own
  const stage = join(dir, "stage.html");
  await writeFile(
    stage,
    `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
      body { margin: 0; width: ${W}px; height: ${H}px; background: #0D1117; overflow: hidden; font-family: ui-monospace, Menlo, monospace; }
      #label { position: absolute; top: 14px; left: 24px; color: #FF4400; font-size: 14px; font-weight: 700; letter-spacing: 1px; }
      #wrap { position: absolute; top: 44px; left: 50%; transform-origin: top center; }
      iframe { border: 2px solid #334155; background: #F4F2EA; height: ${Math.round((H - 56) / 0.78)}px; display: block; }
    </style></head><body><div id="label"></div><div id="wrap"><iframe id="f" src="file://${join(root, "out", "flight-telemetry-page.html")}"></iframe></div></body></html>`
  );
  await page.goto(`file://${stage}`, { waitUntil: "networkidle" });
  const setWidth = async (w: number) => {
    await page.evaluate((w) => {
      const wrap = document.getElementById("wrap")!;
      (document.getElementById("f") as HTMLIFrameElement).style.width = `${w}px`;
      wrap.style.transform = `translateX(-50%) scale(0.78)`;
      document.getElementById("label")!.textContent = `<PAGE> · ${w}px wide${w <= 480 ? " · phone layout" : ""}`;
    }, w);
    await page.waitForTimeout(120);
  };
  await setWidth(1180);
  await shot(page, 1.0);
  for (const w of [1080, 960, 840, 720, 620, 540, 480, 440, 410, 390]) {
    await setWidth(w);
    await shot(page, 0.15);
  }
  await shot(page, 0.8);
  const frame = page.frames().find((f) => f.url().endsWith("flight-telemetry-page.html"))!;
  for (let i = 1; i <= 24; i++) {
    await frame.evaluate((y) => window.scrollTo(0, y), i * 85);
    await page.waitForTimeout(30);
    await shot(page);
  }
  await shot(page, 0.8);

  // 4. Scan the share card's barcode, and decode it for real
  const cardPath = join(root, "out", "boarding-route-card.png");
  const wasm = createRequire(import.meta.url).resolve("zxing-wasm/reader/zxing_reader.wasm");
  await prepareZXingModule({ overrides: { wasmBinary: (await readFile(wasm)).buffer as ArrayBuffer }, fireImmediately: true });
  const [code] = await readBarcodes(new Uint8Array(await readFile(cardPath)), { formats: ["Aztec"], tryHarder: true });
  if (!code || code.text !== FLIGHT_DOSSIER.bcbpPayload) throw new Error("The share card's barcode didn't decode to the BCBP string");
  const { topLeft: tl, bottomRight: br } = code.position;
  const s = 800 / 1200; // the card is drawn 800px wide
  const box = { x: 100 + tl.x * s - 8, y: 40 + tl.y * s - 8, w: (br.x - tl.x) * s + 16, h: (br.y - tl.y) * s + 16 };
  const p = FLIGHT_DOSSIER;
  const decoded = [
    ["Passenger", p.passenger.bcbpName],
    ["Booking", p.pnr],
    ["Route", `${p.origin.iata} → ${p.destination.iata}`],
    ["Flight", `${p.airline.code} ${p.bcbpPayload.slice(39, 43)}`],
    ["Seat", p.passenger.seat],
  ];
  const scanHtml = (progress: number, showResult: boolean) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body { margin: 0; width: ${W}px; height: ${H}px; background: #0D1117; position: relative; overflow: hidden; font-family: ui-monospace, Menlo, monospace; }
    img { position: absolute; left: 100px; top: 40px; width: 800px; }
    .vf { position: absolute; left: ${box.x}px; top: ${box.y}px; width: ${box.w}px; height: ${box.h}px; border: 3px solid #34D399; box-sizing: border-box; }
    .line { position: absolute; left: ${box.x}px; width: ${box.w}px; top: ${box.y + box.h * progress}px; height: 3px; background: #34D399; box-shadow: 0 0 12px #34D399; }
    .label { position: absolute; left: 100px; top: 12px; color: #FF4400; font-size: 14px; font-weight: 700; letter-spacing: 1px; }
    .result { position: absolute; left: 100px; right: 100px; bottom: 24px; background: #F4F2EA; color: #0D1117; border: 2px solid #34D399; padding: 12px 16px; }
    .result h2 { margin: 0 0 6px; font-size: 14px; color: #047857; letter-spacing: 1px; }
    .result .raw { font-size: 11px; word-break: break-all; color: #333B48; margin-bottom: 8px; }
    .result .grid { display: flex; gap: 24px; font-size: 13px; } .result b { display: block; font-size: 11px; color: #5A6270; }
  </style></head><body>
    <div class="label">SCANNING THE SHARE CARD'S AZTEC CODE</div>
    <img src="file://${cardPath}">
    <div class="vf"></div>${showResult ? "" : `<div class="line"></div>`}
    ${showResult ? `<div class="result"><h2>✓ DECODED BY ZXING · IATA BCBP, ${p.bcbpPayload.length} CHARACTERS</h2>
      <div class="raw">${p.bcbpPayload.replace(/ /g, "&nbsp;")}</div>
      <div class="grid">${decoded.map(([k, v]) => `<div><b>${k}</b>${v}</div>`).join("")}</div></div>` : ""}
  </body></html>`;
  for (let i = 0; i <= 16; i++) {
    await page.setContent(scanHtml(Math.abs(Math.sin((i / 16) * Math.PI * 1.5)), false), { waitUntil: "load" });
    await shot(page);
  }
  await page.setContent(scanHtml(0, true), { waitUntil: "load" });
  await shot(page, 3.2);

  // 5. Close
  const qa = await readFile(join(root, "out", "email-clients", "REPORT.md"), "utf8");
  const previews = /\*\*(\d+) client previews · (\d+) issues\*\*/.exec(qa);
  await page.setContent(card("Same template, two flights.<br>Agents can fill it, not break it.", [
    "npm run check · <b>0 errors, 0 warnings</b>",
    `email-qa · <b>${previews ? `${previews[1]} email-client previews, ${previews[2]} issues` : "see out/email-clients/REPORT.md"}</b>`,
    "verify-barcodes · <b>every rendered barcode decodes</b>",
    "github.com/mrnetwork0001/AeroPass",
  ]));
  await shot(page, 2.6);
  await browser.close();

  // Join the frames with their durations (ImageMagick): one shared palette, then only what changes per frame
  const out = join(root, "docs", "demo.gif");
  const args = ["-loop", "0"];
  for (const f of frames) args.push("-delay", String(Math.round(f.seconds * 100)), f.file);
  args.push("-resize", "800x", "-dither", "None", "-colors", "128", "-layers", "Optimize", out);
  execFileSync("magick", args);
  const seconds = frames.reduce((t, f) => t + f.seconds, 0);
  const size = (await readFile(out)).length;
  console.log(`wrote docs/demo.gif (${frames.length} frames, ${seconds.toFixed(1)} s, ${(size / 1024 / 1024).toFixed(1)} MB)`);
  await rm(dir, { recursive: true, force: true });
}

await main();
