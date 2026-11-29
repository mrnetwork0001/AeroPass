/**
 * The repository's landing page (index.html at the repo root), for GitHub Pages: every rendered
 * output one click away, so judges see the email, page, PDF and previews rendered rather than
 * as source. Built with Hyper Elements' own <Page>, from the same theme and both scenarios.
 */
import React from "react";
import {
  Button,
  Column,
  Grid,
  Heading,
  Image,
  Link,
  Page,
  Row,
  Section,
  Span,
  Text,
} from "@hyper-elements/react";
import { aeropassTheme, COLORS, FONTS } from "./theme";
import { SCENARIOS } from "./scenarios";

const REPO = "https://github.com/mrnetwork0001/AeroPass";

const label = { fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, letterSpacing: 1.2, color: COLORS.muted } as const;

function OutputCard({
  kicker,
  title,
  text,
  image,
  href,
  cta,
}: {
  kicker: string;
  title: string;
  text: string;
  image: string;
  href: string;
  cta: string;
}) {
  return (
    <Column
      style={{
        backgroundColor: COLORS.surface,
        border: { width: 2, style: "solid", color: COLORS.ink },
        padding: 16,
        gap: 10,
      }}
    >
      <Text style={{ ...label, color: COLORS.orangeText }}>{kicker}</Text>
      <Heading level={3} style={{ fontSize: 18 }}>
        {title}
      </Heading>
      <Image src={image} alt={`${title} preview`} style={{ width: "100%", border: { width: 1, style: "solid", color: COLORS.borderSoft } }} />
      <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: COLORS.inkSecondary }}>{text}</Text>
      <Button href={href}>{cta}</Button>
    </Column>
  );
}

function FlightSection({ id, dir, shots }: { id: "zrh-hnd" | "zrh-jfk"; dir: string; shots: string }) {
  const s = SCENARIOS[id];
  return (
    <Column style={{ gap: 14 }}>
      <Row stackOnMobile={false} style={{ alignItems: "end", border: { bottom: { width: 2, style: "solid", color: COLORS.ink } }, padding: [0, 0, 8, 0] }}>
        <Column style={{ flex: 2 }}>
          <Heading level={2} style={{ fontSize: 24, mobile: { fontSize: 20 } }}>
            {s.flight.number} · {s.origin.iata} → {s.destination.iata}
          </Heading>
        </Column>
        <Column style={{ flex: 1 }}>
          <Text style={{ ...label, textAlign: "right" }}>{s.story.title.toUpperCase()}</Text>
        </Column>
      </Row>
      <Grid columns={4} style={{ gap: 16 }}>
        <OutputCard
          kicker="<EMAIL> · 600PX"
          title="Gate-change email"
          text={`Gate ${s.gateDispatch.previousGate} to ${s.gateDispatch.assignedGate}, the boarding coupon and a flight log built from tables for Outlook.`}
          image={`${shots}/thumb-email.png`}
          href={`${dir}/gate-change-email.html`}
          cta="Open the email"
        />
        <OutputCard
          kicker="<PAGE> · 1140PX"
          title="Live flight page"
          text="Route map fitted to the flight, the scannable boarding stub and the waypoint log. Resize it to phone width."
          image={`${shots}/thumb-page.png`}
          href={`${dir}/flight-telemetry-page.html`}
          cta="Open the page"
        />
        <OutputCard
          kicker="<DOCUMENT> · A4 PDF"
          title="Boarding dossier"
          text="Boarding pass, route brief, fare receipt and CO₂ statement on two A4 pages. Scan its Aztec code."
          image={`${shots}/thumb-document.png`}
          href={`${dir}/boarding-dossier.pdf`}
          cta="Open the PDF"
        />
        <OutputCard
          kicker="<CANVAS> · 1200×630"
          title="Share card"
          text="The route map, the boarding coupon and the barcode as a PNG (and an SVG)."
          image={`${shots}/canvas-card.png`}
          href={`${dir}/boarding-route-card.png`}
          cta="Open the card"
        />
      </Grid>
    </Column>
  );
}

export default function Gallery() {
  return (
    <Page
      theme={aeropassTheme}
      width={1140}
      lang="en"
      title="AeroPass · every rendered output"
      description="A Hyper Elements template: one flight record becomes a gate-change email, a live web page, an A4 boarding PDF and a share card."
      style={{ backgroundColor: COLORS.paper }}
    >
      <Section style={{ padding: [28, 24], gap: 28 }}>
        <Column style={{ backgroundColor: COLORS.ink, padding: [24, 28], gap: 8 }}>
          <Text style={{ fontFamily: FONTS.heading, fontSize: 30, fontWeight: 900, color: COLORS.white, mobile: { fontSize: 24 } }}>
            <Span style={{ backgroundColor: COLORS.orange, color: COLORS.ink, fontFamily: FONTS.mono }}>{" + "}</Span> AEROPASS
          </Text>
          <Text style={{ fontFamily: FONTS.body, fontSize: 16, color: "#CBD5E1" }}>
            A Hyper Elements template that turns one flight record into everything an airline sends when a gate
            changes. Every output below is rendered; nothing is a mock-up.
          </Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 12, color: "#94A3B8" }}>
            HELVETIA AIRLINES IS FICTIONAL ·{" "}
            <Link href={REPO} style={{ color: COLORS.orange }}>
              Source code and README on GitHub
            </Link>
          </Text>
        </Column>

        <Image src="docs/screenshots/hero-composite.png" alt="AeroPass: one flight record to email, page, PDF and card" style={{ width: "100%" }} />

        <FlightSection id="zrh-hnd" dir="out" shots="docs/screenshots" />
        <FlightSection id="zrh-jfk" dir="out/scenarios/zrh-jfk" shots="docs/screenshots/zrh-jfk" />

        <Column style={{ gap: 14 }}>
          <Heading id="second-message-type" level={2} style={{ fontSize: 24, mobile: { fontSize: 20 } }}>
            A second message type: delays and cancellations
          </Heading>
          <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: COLORS.inkSecondary }}>
            helvetia.DisruptionDispatch shares the gate-change template&apos;s masthead, banner and slot rules, and adds
            stricter fields: the status is a choice of DELAYED or CANCELLED, times must read like 11:30 CET, and the
            flight number must be one of the airline&apos;s own.
          </Text>
          <Grid columns={2} style={{ gap: 16 }}>
            <OutputCard
              kicker="TEMPLATE() · DELAYED"
              title="XH 22 delayed 45 minutes"
              text="The same flight as the second scenario, 10:45 to 11:30 CET, with the new boarding time and one call to action."
              image="docs/screenshots/delay-dispatch.png"
              href="out/delay-dispatch.html"
              cta="Open the delay notice"
            />
            <OutputCard
              kicker="TEMPLATE() · CANCELLED"
              title="XH 22 cancelled and rebooked"
              text="The same template with status CANCELLED: the banner changes, and the advisory offers the rebooking."
              image="docs/screenshots/cancellation-dispatch.png"
              href="out/cancellation-dispatch.html"
              cta="Open the cancellation"
            />
          </Grid>
        </Column>

        <Column style={{ gap: 14 }}>
          <Heading id="checks-you-can-open" level={2} style={{ fontSize: 24, mobile: { fontSize: 20 } }}>
            Checks you can open
          </Heading>
          <Grid columns={3} style={{ gap: 16 }}>
            <OutputCard
              kicker="EMAIL-CLIENTS · 22 PREVIEWS"
              title="Every email client"
              text="Classic Outlook, Outlook.com, Outlook for Mac, Gmail, Apple Mail, Yahoo and AOL, light and dark. Each preview lists what that client changed."
              image="docs/screenshots/email-clients-grid.png"
              href="out/email-clients/apple-mail.iphone.html"
              cta="Open Apple Mail on iPhone"
            />
            <OutputCard
              kicker="TEMPLATE() · AGENT-SAFE"
              title="The email an agent wrote"
              text="The gate-change template accepted this fill and rejected five bad ones (an image, a foreign link, an overlong gate, vague link text, a second button); the delay template rejected three more."
              image="docs/screenshots/agent-accepted.png"
              href="out/agent-demo/accepted-dispatch.html"
              cta="Open the agent's email"
            />
            <OutputCard
              kicker="SAME TEMPLATE · TWO FLIGHTS"
              title="Tailwind vs headwind"
              text="Swap the record and every output follows: the map refits, the wind flips, the barcode re-encodes."
              image="docs/screenshots/scenarios-compare.png"
              href={`${REPO}#same-template-two-flights`}
              cta="Read how it works"
            />
          </Grid>
          <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: COLORS.inkSecondary }}>
            All 22 previews:{" "}
            {[
              "outlook", "outlook-com", "outlook-com.mac", "outlook-mac", "outlook-mac.dark", "gmail", "gmail.mac",
              "gmail-app", "gmail-app.iphone", "gmail-app-other", "apple-mail", "apple-mail.dark", "apple-mail.iphone",
              "apple-mail.iphone.dark", "yahoo", "yahoo.dark", "yahoo.mac", "yahoo.mac.dark", "aol", "aol.dark",
              "aol.mac", "aol.mac.dark",
            ].map((f, i) => (
              <React.Fragment key={f}>
                {i > 0 ? " · " : ""}
                <Link href={`out/email-clients/${f}.html`} style={{ color: COLORS.orangeText }}>
                  {f}
                </Link>
              </React.Fragment>
            ))}
            .
          </Text>
        </Column>
      </Section>
    </Page>
  );
}
