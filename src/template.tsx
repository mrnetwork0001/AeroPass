/**
 * AeroPass Brand Template (`helvetia.GateDispatch`)
 *
 * Demonstrates `@hyper-elements/react/template` + `@hyper-elements/lint` guardrails:
 * Fixed airline masthead, typed operational fields (flightNumber, pnr, previousGate,
 * assignedGate, boardingOpens), a constrained `advisorySlot` allowing only approved
 * elements (`Column`, `Heading`, `Text`, `Button`, `Link`), and domain/layout rules.
 */
import React from "react";
import {
  Button,
  Column,
  Email,
  Heading,
  Link,
  Section,
  Span,
  Text,
  prop,
} from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import { aeropassTheme, COLORS, FONTS } from "./theme";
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
    advisorySlot: field.slot({
      label: "Terminal Transit & Lounge Advisory Slot",
      required: true,
      allow: [Column, Heading, Text, Button, Link],
      styles: "none",
      guidance:
        "One short operational advisory block with transit instructions and a single primary CTA button.",
    }),
  },
  rules: {
    plugins: { lint: lint({ kind: "transactional" }) },
    require: {
      lint: ["link-text", "lang"],
      core: ["layout/overflow"],
    },
    links: {
      domains: ["aeropass.helvetia.example", "*.helvetia.example"],
    },
    root: {
      lang: true,
      previewText: true,
    },
  },
  example: {
    preview: `GATE CHANGE: ${FLIGHT_DOSSIER.flight.number} (${FLIGHT_DOSSIER.origin.iata} -> ${FLIGHT_DOSSIER.destination.iata}) now boards at Gate ${FLIGHT_DOSSIER.gateDispatch.assignedGate} at ${FLIGHT_DOSSIER.gateDispatch.boardingOpensLocal}.`,
    flightNumber: FLIGHT_DOSSIER.flight.number,
    routeLabel: `${FLIGHT_DOSSIER.origin.iata} → ${FLIGHT_DOSSIER.destination.iata}`,
    previousGate: FLIGHT_DOSSIER.gateDispatch.previousGate,
    assignedGate: FLIGHT_DOSSIER.gateDispatch.assignedGate,
    boardingOpens: FLIGHT_DOSSIER.gateDispatch.boardingOpensLocal,
    advisorySlot: (
      <Column>
        <Heading level={2}>Dock E Midfield Transit Advisory</Heading>
        <Text>
          Board the automated Skymetro from the Main Terminal to Dock E (3 minutes). Your Alpine
          Summit Lounge is located 180 meters east of the reassigned gate.
        </Text>
        <Button href="https://aeropass.helvetia.example/passes/HK9X4M/wallet">
          Download Updated Boarding Pass
        </Button>
      </Column>
    ),
  },
  render(v) {
    return (
      <Email
        theme={aeropassTheme}
        width={600}
        lang="en"
        previewText={v.preview}
        style={{ backgroundColor: COLORS.paper, gap: 16 }}
      >
        <Section style={{ backgroundColor: COLORS.ink, padding: 20 }}>
          <Text
            style={{
              fontFamily: FONTS.heading,
              fontSize: 18,
              fontWeight: 900,
              color: COLORS.white,
            }}
          >
            + HELVETIA AIRLINES · {v.flightNumber} ({v.routeLabel})
          </Text>
        </Section>
        <Section
          style={{
            backgroundColor: COLORS.orange,
            padding: 20,
          }}
        >
          <Text
            style={{
              fontFamily: FONTS.heading,
              fontSize: 22,
              fontWeight: 900,
              color: COLORS.white,
            }}
          >
            GATE REASSIGNED: <Span style={{ textDecoration: "line-through" }}>{v.previousGate}</Span>{" "}
            → {v.assignedGate} · BOARDING {v.boardingOpens}
          </Text>
        </Section>
        <Section
          field="advisorySlot"
          style={{
            backgroundColor: COLORS.surface,
            padding: 24,
            border: { width: 2, style: "solid", color: COLORS.ink },
          }}
        >
          {v.advisorySlot}
        </Section>
        <Section style={{ padding: 16 }}>
          <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted }}>
            Helvetia Airlines Operations Control (LSZH).{" "}
            <Link
              href="https://aeropass.helvetia.example/alerts/preferences"
              style={{ color: COLORS.orangeText }}
            >
              Manage operational flight notifications
            </Link>
            .
          </Text>
        </Section>
      </Email>
    );
  },
});
