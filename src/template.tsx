/**
 * AeroPass Brand Template (`helvetia.GateDispatch`)
 *
 * Demonstrates `@hyper-elements/react/template` + `@hyper-elements/lint` guardrails:
 * the airline's masthead, gate banner and footer are fixed (src/brand-chrome.tsx, shared with the
 * delay and cancellation template) and styled like the main gate-change email; typed operational fields (flightNumber, routeLabel, previousGate, assignedGate,
 * boardingOpens, preview) have length limits; one `advisorySlot` takes only Heading, Text, Button
 * and Link, at most one heading and exactly one button, with spacing set by the template, not the
 * filler; links must stay on the airline's domains, and the lint rules must pass.
 */
import React from "react";
import { Button, Heading, Span, Text, prop } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { BRAND_RULES, BrandEmail, advisorySlot } from "./brand-chrome";
import { FLIGHT_DOSSIER } from "./data";

export default template({
  id: "helvetia.GateDispatch",
  version: "1.0.0",
  label: "Helvetia Airlines Gate Reassignment Dispatch",
  guidance:
    "Operational gate reassignment bulletin for departing flights. Concise aviation telemetry style.",
  root: "Email",
  fields: {
    preview: prop.text({
      label: "Inbox preview text",
      required: true,
      maxLength: 140,
      guidance: "Summarize the flight number, new gate, and boarding opening time.",
    }),
    flightNumber: prop.text({
      label: "Flight number",
      required: true,
      maxLength: 12,
    }),
    routeLabel: prop.text({
      label: "Route IATA pair",
      required: true,
      maxLength: 32,
    }),
    previousGate: prop.text({
      label: "Previous gate",
      required: true,
      maxLength: 8,
    }),
    assignedGate: prop.text({
      label: "Assigned gate",
      required: true,
      maxLength: 8,
    }),
    boardingOpens: prop.text({
      label: "Boarding opening time",
      required: true,
      maxLength: 20,
    }),
    advisorySlot: advisorySlot(
      "Terminal Transit & Lounge Advisory Slot",
      "One short operational advisory: an optional heading, transit instructions, and a single primary CTA button."
    ),
  },
  rules: BRAND_RULES,
  example: {
    preview: `GATE CHANGE: ${FLIGHT_DOSSIER.flight.number} (${FLIGHT_DOSSIER.origin.iata} -> ${FLIGHT_DOSSIER.destination.iata}) now boards at Gate ${FLIGHT_DOSSIER.gateDispatch.assignedGate} at ${FLIGHT_DOSSIER.gateDispatch.boardingOpensLocal}.`,
    flightNumber: FLIGHT_DOSSIER.flight.number,
    routeLabel: `${FLIGHT_DOSSIER.origin.iata} → ${FLIGHT_DOSSIER.destination.iata}`,
    previousGate: FLIGHT_DOSSIER.gateDispatch.previousGate,
    assignedGate: FLIGHT_DOSSIER.gateDispatch.assignedGate,
    boardingOpens: FLIGHT_DOSSIER.gateDispatch.boardingOpensLocal,
    advisorySlot: (
      <>
        <Heading level={2}>Dock E Midfield Transit Advisory</Heading>
        <Text>
          Board the automated Skymetro from the Main Terminal to Dock E (3 minutes). Your Alpine
          Summit Lounge is located 180 meters east of the reassigned gate.
        </Text>
        <Button href="https://aeropass.helvetia.example/passes/HK9X4M/wallet">
          Download Updated Boarding Pass
        </Button>
      </>
    ),
  },
  render(v) {
    return (
      <BrandEmail
        preview={v.preview}
        flightNumber={v.flightNumber}
        routeLabel={v.routeLabel}
        dispatchName="GATE DISPATCH"
        bannerKicker="GATE CHANGED · BOARDING SOON"
        bannerHeadline={
          <>
            GATE <Span style={{ textDecoration: "line-through" }}>{v.previousGate}</Span> → {v.assignedGate}
          </>
        }
        boxLabel="BOARDING OPENS"
        boxValue={v.boardingOpens}
        advisory={v.advisorySlot}
      />
    );
  },
});
