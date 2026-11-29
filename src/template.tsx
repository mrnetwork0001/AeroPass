/**
 * AeroPass Brand Template (`helvetia.GateDispatch`)
 *
 * Demonstrates `@hyper-elements/react/template` + `@hyper-elements/lint` guardrails:
 * the airline's masthead, gate banner and footer are fixed and styled like the main gate-change
 * email; typed operational fields (flightNumber, routeLabel, previousGate, assignedGate,
 * boardingOpens, preview) have length limits; one `advisorySlot` takes only Heading, Text, Button
 * and Link, at most one heading and exactly one button, with spacing set by the template, not the
 * filler; links must stay on the airline's domains, and the lint rules must pass.
 */
import React from "react";
import {
  Button,
  Column,
  Email,
  Heading,
  Link,
  Row,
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
      allow: [Heading, Text, Button, Link],
      styles: "none",
      // One heading at most and exactly one call to action: a gate notice has one thing to do next.
      count: { Heading: { max: 1 }, Button: { min: 1, max: 1 } },
      guidance:
        "One short operational advisory: an optional heading, transit instructions, and a single primary CTA button.",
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
      <Email
        theme={aeropassTheme}
        width={600}
        lang="en"
        previewText={v.preview}
        style={{ backgroundColor: COLORS.paper, gap: 16 }}
      >
        <Section style={{ padding: [20, 12, 0, 12] }}>
          {/* Masthead: fixed, as in the main gate-change email */}
          <Column style={{ backgroundColor: COLORS.ink, padding: [18, 24], gap: 4 }}>
            <Row style={{ alignItems: "center", gap: 12 }}>
              <Column style={{ flex: 2, gap: 4 }}>
                <Text style={{ fontFamily: FONTS.heading, fontSize: 18, fontWeight: 900, letterSpacing: 1.5, color: COLORS.white }}>
                  <Span style={{ backgroundColor: COLORS.orange, color: COLORS.ink, fontFamily: FONTS.mono, fontWeight: 600 }}>
                    {"\u00a0+\u00a0"}
                  </Span>{" "}
                  HELVETIA AIRLINES · {v.flightNumber}
                </Text>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8", letterSpacing: 0.8 }}>
                  SUMMIT ALLIANCE · GATE DISPATCH · {v.routeLabel}
                </Text>
              </Column>
              <Column style={{ flex: 1 }}>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.orange, letterSpacing: 1, textAlign: "right" }}>
                  OPS BULLETIN · GATE
                </Text>
              </Column>
            </Row>
          </Column>
        </Section>

        <Section style={{ padding: [0, 12] }}>
          {/* Gate banner: fixed layout, the filler only supplies the gates and the time */}
          <Column
            style={{
              backgroundColor: COLORS.orange,
              padding: [16, 22],
              border: { width: 2, style: "solid", color: COLORS.ink },
            }}
          >
            <Row style={{ alignItems: "center", gap: 12 }}>
              <Column style={{ flex: 3, gap: 4 }}>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, letterSpacing: 1.2, color: COLORS.ink }}>
                  GATE CHANGED · BOARDING SOON
                </Text>
                <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: COLORS.white }}>
                  GATE <Span style={{ textDecoration: "line-through" }}>{v.previousGate}</Span> → {v.assignedGate}
                </Text>
              </Column>
              <Column style={{ flex: 2, backgroundColor: COLORS.ink, padding: [8, 12], alignItems: "center" }}>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#CBD5E1", letterSpacing: 1 }}>
                  BOARDING OPENS
                </Text>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 600, color: COLORS.white }}>
                  {v.boardingOpens}
                </Text>
              </Column>
            </Row>
          </Column>
        </Section>

        <Section style={{ padding: [0, 12] }}>
          {/* The agent's advisory: the template sets the box and the spacing between its blocks */}
          <Column
            field="advisorySlot"
            style={{
              backgroundColor: COLORS.surface,
              padding: 24,
              gap: 14,
              border: { width: 2, style: "solid", color: COLORS.ink },
            }}
          >
            {v.advisorySlot}
          </Column>
        </Section>

        <Section style={{ padding: [0, 16, 20, 16] }}>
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
