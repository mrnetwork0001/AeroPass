import React from "react";
import { formatDiagnostics, outline, validate, type Diagnostic } from "@hyper-elements/react";
import { emailClients } from "@hyper-elements/email-clients";

import GateChangeAlertEmail from "./email";
import FlightTelemetryPage from "./page";
import BoardingDossierDocument from "./document";
import BoardingRouteCanvas from "./canvas";
import GateDispatchTemplate from "./template";
import Gallery from "./gallery";
import DisruptionTemplate, { CANCELLATION_EXAMPLE } from "./template-disruption";
import { DEFAULT_SCENARIO_ID, selectScenario } from "./data";
import { SCENARIO_IDS } from "./scenarios";

const counts = (ds: readonly Diagnostic[]) => ({
  errors: ds.filter((d) => d.severity === "error").length,
  warnings: ds.filter((d) => d.severity === "warning").length,
  notes: ds.filter((d) => d.severity !== "error" && d.severity !== "warning").length,
});

async function main() {
  const plugin = await emailClients();
  let totalErrors = 0;
  let totalWarnings = 0;

  const targets = [
    {
      label: "Email (GateChangeAlertEmail + email-clients plugin)",
      el: <GateChangeAlertEmail />,
      opts: { plugins: [plugin] },
    },
    {
      label: "Page (FlightTelemetryPage)",
      el: <FlightTelemetryPage />,
      opts: undefined,
    },
    {
      label: "Document (BoardingDossierDocument)",
      el: <BoardingDossierDocument />,
      opts: undefined,
    },
    {
      label: "Canvas (BoardingRouteCanvas)",
      el: <BoardingRouteCanvas />,
      opts: undefined,
    },
    {
      label: "Gallery (index.html for GitHub Pages)",
      el: <Gallery />,
      opts: undefined,
    },
    {
      label: "Brand Template (helvetia.GateDispatch example)",
      el: <GateDispatchTemplate {...GateDispatchTemplate.example!} />,
      opts: undefined,
    },
  ];

  // Every output reads the active scenario when it renders, so the same elements check each flight.
  for (const id of SCENARIO_IDS) {
    selectScenario(id);
    for (const t of targets) {
      if ((t.label.startsWith("Brand Template") || t.label.startsWith("Gallery")) && id !== DEFAULT_SCENARIO_ID) continue;
      const res = validate(t.el, t.opts);
      const c = counts(res.diagnostics);
      totalErrors += c.errors;
      totalWarnings += c.warnings;
      console.log(`[${id}] [${t.label}] errors=${c.errors} warnings=${c.warnings} notes=${c.notes}`);
      const formatted = formatDiagnostics(res.diagnostics as Diagnostic[]);
      if (formatted && (c.errors > 0 || c.warnings > 0)) {
        console.log(formatted);
      }
    }
  }
  selectScenario(DEFAULT_SCENARIO_ID);

  // The brand template's own check: its values, its design, and its required lint rules
  // (link domains, link text, lang, preview text, contrast) on its example fill.
  for (const [label, T, values] of [
    ["helvetia.GateDispatch example", GateDispatchTemplate, GateDispatchTemplate.example],
    ["helvetia.DisruptionDispatch delay", DisruptionTemplate, DisruptionTemplate.example],
    ["helvetia.DisruptionDispatch cancellation", DisruptionTemplate, CANCELLATION_EXAMPLE],
  ] as const) {
    const tpl = (T as typeof GateDispatchTemplate).check({ ...(values as object) });
    const tc = counts(tpl.diagnostics);
    totalErrors += tc.errors + (tpl.valid ? 0 : 1);
    totalWarnings += tc.warnings;
    console.log(`[check() with lint rules: ${label}] valid=${tpl.valid} errors=${tc.errors} warnings=${tc.warnings} notes=${tc.notes}`);
    if (tc.errors > 0 || tc.warnings > 0) console.log(formatDiagnostics(tpl.diagnostics as Diagnostic[]));
  }

  console.log("\n--- Structural Outline (Email Root) ---");
  console.log(outline(<GateChangeAlertEmail />).split("\n").slice(0, 18).join("\n") + "\n...");

  console.log(`\n=== SUMMARY: ${totalErrors} errors, ${totalWarnings} warnings ===`);
  if (totalErrors > 0 || totalWarnings > 0) {
    process.exitCode = 1;
  }
}

await main();
