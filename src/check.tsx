import React from "react";
import { formatDiagnostics, outline, validate, type Diagnostic } from "@hyper-elements/react";
import { emailClients } from "@hyper-elements/email-clients";

import GateChangeAlertEmail from "./email";
import FlightTelemetryPage from "./page";
import BoardingDossierDocument from "./document";
import BoardingRouteCanvas from "./canvas";
import GateDispatchTemplate from "./template";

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
      label: "Brand Template (helvetia.GateDispatch example)",
      el: <GateDispatchTemplate {...GateDispatchTemplate.example!} />,
      opts: undefined,
    },
  ];

  for (const t of targets) {
    const res = validate(t.el, t.opts);
    const c = counts(res.diagnostics);
    totalErrors += c.errors;
    totalWarnings += c.warnings;
    console.log(`[${t.label}] errors=${c.errors} warnings=${c.warnings} notes=${c.notes}`);
    const formatted = formatDiagnostics(res.diagnostics as Diagnostic[]);
    if (formatted && (c.errors > 0 || c.warnings > 0)) {
      console.log(formatted);
    }
  }

  console.log("\n--- Structural Outline (Email Root) ---");
  console.log(outline(<GateChangeAlertEmail />).split("\n").slice(0, 18).join("\n") + "\n...");

  console.log(`\n=== SUMMARY: ${totalErrors} errors, ${totalWarnings} warnings ===`);
  if (totalErrors > 0 || totalWarnings > 0) {
    process.exitCode = 1;
  }
}

await main();
