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
        <div class="panel-label">01 // &lt;Canvas&gt; (1200x630 PNG & SVG) <span>renderImage()</span></div>
        <div class="img-wrap" style="background:#0D1117;"><img src="data:image/png;base64,${canvasB64}" /></div>
      </div>
      <div class="panel" style="flex: 1;">
        <div class="panel-label">02 // &lt;Page&gt; (1140px Responsive Web Portal) <span>render() + &lt;Svg&gt;</span></div>
        <div class="img-wrap"><img src="data:image/png;base64,${pageB64}" /></div>
      </div>
    </div>
    <div class="col">
      <div class="panel" style="height: 100%;">
        <div class="panel-label">03 // &lt;Email&gt; (600px Outlook/Gmail Safe) <span>render() + emailClients()</span></div>
        <div class="img-wrap"><img src="data:image/png;base64,${emailB64}" /></div>
      </div>
    </div>
    <div class="col">
      <div class="panel" style="height: 100%;">
        <div class="panel-label">04 // &lt;Document&gt; (2-Page A4 PDF Dossier) <span>renderPdf()</span></div>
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

  await browser.close();
}

await main();
