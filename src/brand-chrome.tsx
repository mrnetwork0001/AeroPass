/**
 * The fixed parts every Helvetia Airlines brand template shares: the masthead, the orange banner,
 * the box the agent's advisory goes in, the footer, the advisory slot's rules and the template rules.
 * src/template.tsx (gate change) and src/template-disruption.tsx (delay or cancellation) both
 * render through BrandEmail, so a fix here reaches every notice an agent can send.
 */
import React from "react";
import { Button, Column, Email, Heading, Link, Row, Section, Span, Text } from "@hyper-elements/react";
import { field } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import { aeropassTheme, COLORS, FONTS } from "./theme";

/** Rules every brand template applies to its result. */
export const BRAND_RULES = {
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
} as const;

/** The one open block of every notice: headings, text, links and exactly one call to action. */
export function advisorySlot(label: string, guidance: string) {
  return field.slot({
    label,
    required: true,
    allow: [Heading, Text, Button, Link],
    styles: "none",
    // One heading at most and exactly one call to action: a notice has one thing to do next.
    count: { Heading: { max: 1 }, Button: { min: 1, max: 1 } },
    guidance,
  });
}

/** Times an agent writes, such as "11:30 CET": the pattern rejects "half past eleven" or "11h30". */
export const TIME_PATTERN = "^[0-2][0-9]:[0-5][0-9] [A-Z]{3,4}$";

export function BrandEmail({
  preview,
  flightNumber,
  routeLabel,
  dispatchName,
  bannerKicker,
  bannerHeadline,
  boxLabel,
  boxValue,
  advisory,
}: {
  preview: string;
  flightNumber: string;
  routeLabel: string;
  dispatchName: string;
  bannerKicker: string;
  bannerHeadline: React.ReactNode;
  boxLabel: string;
  boxValue: React.ReactNode;
  advisory: React.ReactNode;
}) {
  return (
    <Email theme={aeropassTheme} width={600} lang="en" previewText={preview} style={{ backgroundColor: COLORS.paper, gap: 16 }}>
      <Section style={{ padding: [20, 12, 0, 12] }}>
        {/* Masthead: fixed, as in the main gate-change email */}
        <Column style={{ backgroundColor: COLORS.ink, padding: [18, 24], gap: 4 }}>
          <Row style={{ alignItems: "center", gap: 12 }}>
            <Column style={{ flex: 2, gap: 4 }}>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 18, fontWeight: 900, letterSpacing: 1.5, color: COLORS.white }}>
                <Span style={{ backgroundColor: COLORS.orange, color: COLORS.ink, fontFamily: FONTS.mono, fontWeight: 600 }}>
                  {" + "}
                </Span>{" "}
                HELVETIA AIRLINES · {flightNumber}
              </Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8", letterSpacing: 0.8 }}>
                SUMMIT ALLIANCE · {dispatchName} · {routeLabel}
              </Text>
            </Column>
            <Column style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: COLORS.orange, letterSpacing: 1, textAlign: "right" }}>
                OPS BULLETIN
              </Text>
            </Column>
          </Row>
        </Column>
      </Section>

      <Section style={{ padding: [0, 12] }}>
        {/* Banner: fixed layout; the template supplies the words, the filler only the values */}
        <Column style={{ backgroundColor: COLORS.orange, padding: [16, 22], border: { width: 2, style: "solid", color: COLORS.ink } }}>
          <Row style={{ alignItems: "center", gap: 12 }}>
            <Column style={{ flex: 3, gap: 4 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, letterSpacing: 1.2, color: COLORS.ink }}>
                {bannerKicker}
              </Text>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 24, fontWeight: 900, color: COLORS.white }}>{bannerHeadline}</Text>
            </Column>
            <Column style={{ flex: 2, backgroundColor: COLORS.ink, padding: [8, 12], alignItems: "center" }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#CBD5E1", letterSpacing: 1 }}>{boxLabel}</Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 600, color: COLORS.white }}>{boxValue}</Text>
            </Column>
          </Row>
        </Column>
      </Section>

      <Section style={{ padding: [0, 12] }}>
        {/* The agent's advisory: the template sets the box and the spacing between its blocks */}
        <Column
          field="advisorySlot"
          style={{ backgroundColor: COLORS.surface, padding: 24, gap: 14, border: { width: 2, style: "solid", color: COLORS.ink } }}
        >
          {advisory}
        </Column>
      </Section>

      <Section style={{ padding: [0, 16, 20, 16] }}>
        <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted }}>
          Helvetia Airlines Operations Control (LSZH).{" "}
          <Link href="https://aeropass.helvetia.example/alerts/preferences" style={{ color: COLORS.orangeText }}>
            Manage operational flight notifications
          </Link>
          .
        </Text>
      </Section>
    </Email>
  );
}
