import { chromium } from "playwright";
import { copyFile, mkdir, readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { selectScenario, DEFAULT_SCENARIO_ID } from "./data";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out");
const shotsDir = join(root, "docs", "screenshots");

async function main() {
  await mkdir(shotsDir, { recursive: true });

  // 1. Copy the native Canvas PNG directly
  await copyFile(join(outDir, "boarding-route-card.png"), join(shotsDir, "canvas-card.png"));
  console.log("copied docs/screenshots/canvas-card.png");

  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ deviceScaleFactor: 2 });

  // 2. Email Preview Screenshot
  const emailPage = await context.newPage();
  await emailPage.setViewportSize({ width: 680, height: 900 });
  await emailPage.goto(`file://${join(outDir, "gate-change-email.html")}`, {
    waitUntil: "networkidle",
  });
  await emailPage.screenshot({
    path: join(shotsDir, "email-preview.png"),
    fullPage: true,
  });
  console.log("wrote docs/screenshots/email-preview.png");

  // 3. Web Page Telemetry Portal Screenshot
  const webPage = await context.newPage();
  await webPage.setViewportSize({ width: 1220, height: 1000 });
  await webPage.goto(`file://${join(outDir, "flight-telemetry-page.html")}`, {
    waitUntil: "networkidle",
  });
  await webPage.screenshot({
    path: join(shotsDir, "page-full.png"),
    fullPage: true,
  });
  console.log("wrote docs/screenshots/page-full.png");

  // 4. Document Print HTML Screenshot
  const docPage = await context.newPage();
  await docPage.setViewportSize({ width: 900, height: 1200 });
  await docPage.goto(`file://${join(outDir, "boarding-dossier.html")}`, {
    waitUntil: "networkidle",
  });
  await docPage.screenshot({
    path: join(shotsDir, "document-print.png"),
    fullPage: true,
  });
  console.log("wrote docs/screenshots/document-print.png");

  // 5. Build Hero Composite Showcase Banner (1600x980) combining all 4 formats
  const emailB64 = (await readFile(join(shotsDir, "email-preview.png"))).toString("base64");
  const pageB64 = (await readFile(join(shotsDir, "page-full.png"))).toString("base64");
  const docB64 = (await readFile(join(shotsDir, "document-print.png"))).toString("base64");
  const canvasB64 = (await readFile(join(shotsDir, "canvas-card.png"))).toString("base64");
  const clientCount = (await readdir(join(outDir, "email-clients"))).filter((f) => f.endsWith(".html")).length;

  const compositeHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1600px;
    height: 980px;
    background: #0D1117;
    color: #F4F2EA;
    font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 36px 44px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  .header {
    border-bottom: 2px solid #FF4400;
    padding-bottom: 16px;
  }
  .badge {
    display: inline-block;
    background: #FF4400;
    color: #FFF;
    font-family: monospace;
    font-weight: 700;
    font-size: 12px;
    padding: 4px 10px;
    letter-spacing: 1.5px;
    margin-bottom: 8px;
  }
  h1 {
    font-size: 34px;
    font-weight: 900;
    letter-spacing: -0.5px;
    color: #FFFFFF;
  }
  .sub {
    font-family: ui-monospace, Menlo, monospace;
    font-size: 14px;
    color: #94A3B8;
    margin-top: 10px;
    letter-spacing: 0.5px;
  }
  .sub b { color: #34D399; font-weight: 700; }
  .grid {
    display: grid;
    grid-template-columns: 1.25fr 0.9fr 0.85fr;
    gap: 24px;
    flex: 1;
    min-height: 0;
    padding-top: 20px;
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
  }
  .panel {
    background: #161B26;
    border: 2px solid #334155;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow: hidden;
  }
  .panel-label {
    display: flex;
    justify-content: space-between;
    font-family: monospace;
    font-size: 11px;
    font-weight: 700;
    color: #FF4400;
    letter-spacing: 1px;
    border-bottom: 1px solid #334155;
    padding-bottom: 6px;
  }
  .panel-label span { color: #94A3B8; }
  .img-wrap {
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #F4F2EA;
    border: 1px solid #0D1117;
  }
  .img-wrap img {
    width: 100%;
    display: block;
  }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="badge">+ AEROPASS · A HYPER ELEMENTS TEMPLATE FOR AIRLINE GATE CHANGES</div>
      <h1>One flight record → gate-change email, live web page, A4 boarding PDF &amp; share card</h1>
      <div class="sub"><b>0 errors · 0 warnings</b> · ${clientCount} email-client previews, 0 issues · scannable IATA BCBP Aztec barcode · agent-safe brand template</div>
    </div>
  </div>
  <div class="grid">
    <div class="col">
      <div class="panel" style="height: 315px;">
        <div class="panel-label">01 // &lt;Canvas&gt; 1200×630 <span>renderImage()</span></div>
        <div class="img-wrap" style="background:#0D1117;"><img src="data:image/png;base64,${canvasB64}" /></div>
      </div>
      <div class="panel" style="flex: 1;">
        <div class="panel-label">02 // &lt;Page&gt; 1140px <span>render()</span></div>
        <div class="img-wrap"><img src="data:image/png;base64,${pageB64}" /></div>
      </div>
    </div>
    <div class="col">
      <div class="panel" style="height: 100%;">
        <div class="panel-label">03 // &lt;Email&gt; 600px <span>emailClients()</span></div>
        <div class="img-wrap"><img src="data:image/png;base64,${emailB64}" /></div>
      </div>
    </div>
    <div class="col">
      <div class="panel" style="height: 100%;">
        <div class="panel-label">04 // &lt;Document&gt; A4 <span>renderPdf()</span></div>
        <div class="img-wrap"><img src="data:image/png;base64,${docB64}" /></div>
      </div>
    </div>
  </div>
</body>
</html>`;

  const heroPage = await context.newPage();
  await heroPage.setViewportSize({ width: 1600, height: 980 });
  await heroPage.setContent(compositeHtml, { waitUntil: "networkidle" });
  await heroPage.screenshot({
    path: join(shotsDir, "hero-composite.png"),
  });
  console.log("wrote docs/screenshots/hero-composite.png");

  // 6. Scenario 2 (XH 22 ZRH -> JFK) and a side-by-side "same template, two flights" image
  const s2 = join(outDir, "scenarios", "zrh-jfk");
  const s2Shots = join(shotsDir, "zrh-jfk");
  await mkdir(s2Shots, { recursive: true });
  await copyFile(join(s2, "boarding-route-card.png"), join(s2Shots, "canvas-card.png"));
  for (const [file, shot, width] of [
    ["gate-change-email.html", "email-preview.png", 680],
    ["flight-telemetry-page.html", "page-full.png", 1220],
    ["boarding-dossier.html", "document-print.png", 900],
  ] as const) {
    const p = await context.newPage();
    await p.setViewportSize({ width, height: 1000 });
    await p.goto(`file://${join(s2, file)}`, { waitUntil: "networkidle" });
    await p.screenshot({ path: join(s2Shots, shot), fullPage: true });
    await p.close();
    console.log(`wrote docs/screenshots/zrh-jfk/${shot}`);
  }

  // Same-shaped thumbnails (top of each output) for the gallery page's cards
  for (const [dir, shots] of [
    [outDir, shotsDir],
    [s2, s2Shots],
  ] as const) {
    for (const [file, thumb, width] of [
      ["gate-change-email.html", "thumb-email.png", 680],
      ["flight-telemetry-page.html", "thumb-page.png", 1220],
      ["boarding-dossier.html", "thumb-document.png", 900],
    ] as const) {
      const p = await context.newPage();
      await p.setViewportSize({ width, height: Math.round(width * 1.1) });
      await p.goto(`file://${join(dir, file)}`, { waitUntil: "networkidle" });
      await p.screenshot({ path: join(shots, thumb) });
      await p.close();
    }
  }
  console.log("wrote gallery thumbnails");

  // GitHub's social preview (Settings → Social preview takes 1280×640): the share card, centred
  const social = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  await social.setContent(
    `<html><body style="margin:0;width:1280px;height:640px;background:#0D1117;display:flex;align-items:center;justify-content:center">
      <img style="height:630px" src="data:image/png;base64,${(await readFile(join(outDir, "boarding-route-card.png"))).toString("base64")}"></body></html>`,
    { waitUntil: "load" }
  );
  await social.screenshot({ path: join(root, "docs", "social-preview.png") });
  await social.close();
  console.log("wrote docs/social-preview.png (1280x640)");

  // The delay and cancellation notices (helvetia.DisruptionDispatch), for the gallery page
  for (const name of ["delay-dispatch", "cancellation-dispatch"]) {
    const p = await context.newPage();
    await p.setViewportSize({ width: 680, height: 600 });
    await p.goto(`file://${join(outDir, name + ".html")}`, { waitUntil: "networkidle" });
    await p.screenshot({ path: join(shotsDir, name + ".png"), fullPage: true });
    await p.close();
  }
  console.log("wrote docs/screenshots/delay-dispatch.png and cancellation-dispatch.png");

  // The email the agent demo's accepted fill produced, for the gallery page
  const agentPage = await context.newPage();
  await agentPage.setViewportSize({ width: 680, height: 600 });
  await agentPage.goto(`file://${join(outDir, "agent-demo", "accepted-dispatch.html")}`, { waitUntil: "networkidle" });
  await agentPage.screenshot({ path: join(shotsDir, "agent-accepted.png"), fullPage: true });
  await agentPage.close();
  console.log("wrote docs/screenshots/agent-accepted.png");

  const b64 = async (path: string) => (await readFile(path)).toString("base64");
  const caption = (id: "zrh-hnd" | "zrh-jfk") => {
    const f = selectScenario(id);
    return {
      title: `${f.flight.number} · ${f.origin.iata} → ${f.destination.iata}`,
      sub: `${f.story.routeShort} · ${f.telemetry.windWord.toLowerCase()} ${f.telemetry.windDeltaLabel.replace("m", " min")}`,
    };
  };
  const c1 = caption("zrh-hnd");
  const c2 = caption("zrh-jfk");
  selectScenario(DEFAULT_SCENARIO_ID);
  const col = async (title: string, sub: string, dir: string) => `
    <div class="col">
      <div class="label">${title}<span>${sub}</span></div>
      <div class="card"><img src="data:image/png;base64,${await b64(join(dir, "canvas-card.png"))}" /></div>
      <div class="mail"><img src="data:image/png;base64,${await b64(join(dir, "email-preview.png"))}" /></div>
    </div>`;
  const compareHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 1600px; height: 1180px; background: #0D1117; color: #F4F2EA; font-family: Inter, -apple-system, sans-serif; padding: 36px 44px; overflow: hidden; }
    h1 { font-size: 30px; font-weight: 900; color: #fff; }
    .sub { font-family: ui-monospace, Menlo, monospace; font-size: 14px; color: #94A3B8; margin: 8px 0 22px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
    .col { display: flex; flex-direction: column; gap: 14px; }
    .label { font-family: ui-monospace, Menlo, monospace; font-size: 13px; font-weight: 700; color: #FF4400; display: flex; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 6px; }
    .label span { color: #94A3B8; font-weight: 400; }
    .card img { width: 100%; display: block; border: 1px solid #334155; }
    .mail { height: 560px; overflow: hidden; border: 1px solid #334155; background: #F4F2EA; }
    .mail img { width: 100%; display: block; }
  </style></head><body>
    <h1>Same template, two flights: swap the record, every output follows</h1>
    <div class="sub">src/scenarios/zrh-hnd.ts vs src/scenarios/zrh-jfk.ts · no output code changes · tailwind becomes headwind, map refits, barcode re-encodes</div>
    <div class="grid">
      ${await col(c1.title, c1.sub, shotsDir)}
      ${await col(c2.title, c2.sub, s2Shots)}
    </div>
  </body></html>`;
  const comparePage = await context.newPage();
  await comparePage.setViewportSize({ width: 1600, height: 1180 });
  await comparePage.setContent(compareHtml, { waitUntil: "load" });
  await comparePage.screenshot({ path: join(shotsDir, "scenarios-compare.png") });
  console.log("wrote docs/screenshots/scenarios-compare.png");

  await browser.close();
}

await main();
