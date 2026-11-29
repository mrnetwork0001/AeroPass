import React from "react";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ElementsError,
  formatDiagnostics,
  outline,
  render,
  validate,
  type Diagnostic,
} from "@hyper-elements/react";
import { renderPdf } from "@hyper-elements/react/pdf";
import { renderImage } from "@hyper-elements/react/image";
import {
  DEFAULT_EMAIL_CLIENTS,
  emailClients,
  renderInEmailClients,
} from "@hyper-elements/email-clients";
import { readdir, rm } from "node:fs/promises";

import GateChangeAlertEmail from "./email";
import FlightTelemetryPage from "./page";
import BoardingDossierDocument from "./document";
import BoardingRouteCanvas from "./canvas";
import GateDispatchTemplate from "./template";
import Gallery from "./gallery";
import DisruptionTemplate, { CANCELLATION_EXAMPLE } from "./template-disruption";
import { DEFAULT_SCENARIO_ID, FLIGHT_DOSSIER, selectScenario, type ScenarioId } from "./data";
import { SCENARIO_IDS } from "./scenarios";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const baseOutDir = join(root, "out");

const fontFile = (name: string) => readFile(join(root, "assets", "fonts", name));

async function loadFonts() {
  return [
    { family: "Archivo", src: await fontFile("Archivo-500.woff"), weight: 500 },
    { family: "Archivo", src: await fontFile("Archivo-700.woff"), weight: 700 },
    { family: "Archivo", src: await fontFile("Archivo-900.woff"), weight: 900 },
    { family: "Inter", src: await fontFile("Inter-Regular.woff"), weight: 400 },
    { family: "Inter", src: await fontFile("Inter-Medium.woff"), weight: 500 },
    { family: "Inter", src: await fontFile("Inter-SemiBold.woff"), weight: 600 },
    { family: "Inter", src: await fontFile("Inter-Bold.woff"), weight: 700 },
    { family: "JetBrains Mono", src: await fontFile("JetBrainsMono-Regular.woff"), weight: 400 },
    { family: "JetBrains Mono", src: await fontFile("JetBrainsMono-SemiBold.woff"), weight: 600 },
  ];
}

const counts = (ds: readonly Diagnostic[]) => ({
  errors: ds.filter((d) => d.severity === "error").length,
  warnings: ds.filter((d) => d.severity === "warning").length,
  notes: ds.filter((d) => d.severity !== "error" && d.severity !== "warning").length,
});

let totalErrors = 0;
let totalWarnings = 0;

const report = (label: string, ds: readonly Diagnostic[]) => {
  const c = counts(ds);
  totalErrors += c.errors;
  totalWarnings += c.warnings;
  console.log(`\n[${label}] errors=${c.errors} warnings=${c.warnings} notes=${c.notes}`);
  if (c.errors > 0 || c.warnings > 0) {
    const text = formatDiagnostics(ds as Diagnostic[]);
    if (text) console.log(text);
  }
};

async function step<T>(label: string, fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ElementsError) {
      report(`${label} FAILED`, e.diagnostics);
      return null;
    }
    throw e;
  }
}

async function renderScenario(id: ScenarioId, fonts: Awaited<ReturnType<typeof loadFonts>>) {
  selectScenario(id);
  const isDefault = id === DEFAULT_SCENARIO_ID;
  // The default scenario renders into out/; the others into out/scenarios/<id>/.
  const outDir = isDefault ? baseOutDir : join(baseOutDir, "scenarios", id);
  const rel = relative(root, outDir);
  await mkdir(outDir, { recursive: true });
  console.log(`\n━━━ Scenario ${id}: ${FLIGHT_DOSSIER.flight.number} ${FLIGHT_DOSSIER.origin.iata} → ${FLIGHT_DOSSIER.destination.iata} (${FLIGHT_DOSSIER.story.title}) → ${rel}/`);
  const plugin = await emailClients();

  const email = <GateChangeAlertEmail />;
  const page = <FlightTelemetryPage />;
  const doc = <BoardingDossierDocument />;
  const canvas = <BoardingRouteCanvas />;
  const brandTemplateEl = <GateDispatchTemplate {...GateDispatchTemplate.example!} />;

  // ——— 1. Validate all 4 roots + brand template ———
  report("validate email (with email-clients)", validate(email, { plugins: [plugin] }).diagnostics);
  report("validate page", validate(page).diagnostics);
  report("validate document", validate(doc).diagnostics);
  report("validate canvas", validate(canvas).diagnostics);
  if (isDefault) {
    report("validate brand template (helvetia.GateDispatch)", validate(brandTemplateEl).diagnostics);
  }

  // ——— 2. Save text outlines for AI agent inspection ———
  await writeFile(join(outDir, "gate-change-email.outline.txt"), outline(email));
  await writeFile(join(outDir, "flight-telemetry-page.outline.txt"), outline(page));

  // ——— 3. Render Email → HTML + plain text ———
  const emailOut = await step("render email", () => render(email, { plugins: [plugin] }));
  if (emailOut) {
    report("render email", emailOut.diagnostics);
    await writeFile(join(outDir, "gate-change-email.html"), emailOut.html);
    await writeFile(join(outDir, "gate-change-email.txt"), emailOut.text ?? "");
    console.log(`wrote ${rel}/gate-change-email.html (${emailOut.html.length} bytes)`);
  }

  // ——— 4. Render Brand Template → HTML ———
  const tplOut = isDefault ? await step("render brand template", () => render(brandTemplateEl)) : null;
  if (tplOut) {
    report("render brand template", tplOut.diagnostics);
    await writeFile(join(outDir, "brand-template-dispatch.html"), tplOut.html);
    console.log(`wrote ${rel}/brand-template-dispatch.html (${tplOut.html.length} bytes)`);
  }

  // ——— 4b. The second message type: a delay and a cancellation through helvetia.DisruptionDispatch ———
  if (isDefault) {
    for (const [name, values] of [
      ["delay-dispatch.html", DisruptionTemplate.example!],
      ["cancellation-dispatch.html", CANCELLATION_EXAMPLE],
    ] as const) {
      const el = <DisruptionTemplate {...(values as any)} />;
      report(`validate ${name} (helvetia.DisruptionDispatch)`, validate(el).diagnostics);
      const out = await step(`render ${name}`, () => render(el));
      if (out) {
        report(`render ${name}`, out.diagnostics);
        await writeFile(join(outDir, name), out.html);
        console.log(`wrote ${rel}/${name} (${out.html.length} bytes)`);
      }
    }
  }

  // ——— 5. Render Page → Responsive Web HTML ———
  const pageOut = await step("render page", () => render(page));
  if (pageOut) {
    report("render page", pageOut.diagnostics);
    await writeFile(join(outDir, "flight-telemetry-page.html"), pageOut.html);
    await writeFile(join(outDir, "flight-telemetry-page.txt"), pageOut.text ?? "");
    console.log(`wrote ${rel}/flight-telemetry-page.html (${pageOut.html.length} bytes)`);
  }

  // ——— 6. Render Document → Print HTML + 2-Page A4 PDF ———
  const docOut = await step("render document (print html)", () => render(doc));
  if (docOut) {
    report("render document (print html)", docOut.diagnostics);
    await writeFile(join(outDir, "boarding-dossier.html"), docOut.html);
    console.log(`wrote ${rel}/boarding-dossier.html (${docOut.html.length} bytes)`);
  }
  const pdfOut = await step("renderPdf document", () => renderPdf(doc, { fonts }));
  if (pdfOut) {
    report("renderPdf document", pdfOut.diagnostics);
    await writeFile(join(outDir, "boarding-dossier.pdf"), pdfOut.pdf);
    console.log(`wrote ${rel}/boarding-dossier.pdf (${pdfOut.pdf.length} bytes)`);
  }

  // ——— 7. Render Canvas → PNG + SVG ———
  const pngOut = await step("renderImage canvas (png)", () =>
    renderImage(canvas, { fonts, format: "png" })
  );
  if (pngOut) {
    report("renderImage canvas (png)", pngOut.diagnostics);
    await writeFile(join(outDir, "boarding-route-card.png"), pngOut.image);
    console.log(
      `wrote out/boarding-route-card.png (${pngOut.width}x${pngOut.height}, ${pngOut.image.length} bytes)`
    );
  }
  const svgOut = await step("renderImage canvas (svg)", () =>
    renderImage(canvas, { fonts, format: "svg" })
  );
  if (svgOut) {
    report("renderImage canvas (svg)", svgOut.diagnostics);
    await writeFile(join(outDir, "boarding-route-card.svg"), svgOut.image);
    console.log(`wrote ${rel}/boarding-route-card.svg (${svgOut.image.length} bytes)`);
  }

  // ——— 8. Render local previews in every email client the models cover, light and dark ———
  // Classic Outlook, new Outlook, Outlook.com, Outlook for Mac, Gmail (web + Android/iOS apps),
  // Apple Mail (Mac + iPhone), Yahoo Mail, AOL Mail and Samsung Email; webmail on Windows and Mac.
  // The 22 previews (~15 MB) are written for the default scenario only; every scenario's email is
  // still validated above against all 11 client models through the emailClients() plugin.
  if (!isDefault) return;
  const previews = await step("renderInEmailClients", () =>
    renderInEmailClients(email, {
      plugins: [plugin],
      emailClients: [...DEFAULT_EMAIL_CLIENTS],
      dark: true,
    } as Parameters<typeof renderInEmailClients>[1])
  );
  if (previews) {
    report("email-client previews", previews.diagnostics);
    // Clear previews from earlier runs (a client list can shrink); keep REPORT.md from email-qa.
    await mkdir(join(outDir, "email-clients"), { recursive: true });
    for (const f of await readdir(join(outDir, "email-clients"))) {
      if (f.endsWith(".html")) await rm(join(outDir, "email-clients", f));
    }
    for (const s of previews.skipped ?? []) console.log("skipped preview:", JSON.stringify(s));
    for (const p of previews.previews) {
      await writeFile(join(outDir, "email-clients", p.filename), p.html);
      console.log(`wrote ${rel}/email-clients/${p.filename}`);
    }
  }

}

async function main() {
  const fonts = await loadFonts();
  for (const id of SCENARIO_IDS) await renderScenario(id, fonts);
  selectScenario(DEFAULT_SCENARIO_ID);

  // The repository's landing page for GitHub Pages: every output, rendered, one click away.
  const gallery = <Gallery />;
  report("validate gallery (index.html)", validate(gallery).diagnostics);
  const galleryOut = await step("render gallery", () => render(gallery));
  if (galleryOut) {
    report("render gallery", galleryOut.diagnostics);
    await writeFile(join(root, "index.html"), galleryOut.html);
    console.log(`wrote index.html (${galleryOut.html.length} bytes)`);
  }

  console.log(`\n=== AEROPASS BUILD COMPLETE: ${totalErrors} errors, ${totalWarnings} warnings ===`);
  if (totalErrors > 0) process.exitCode = 1;
}

await main();
