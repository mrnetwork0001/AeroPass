import React from "react";
import {
  Button,
  Column,
  Divider,
  Email,
  Heading,
  LineBreak,
  Link,
  Row,
  Section,
  Span,
  Table,
  TableCell,
  TableRow,
  Text,
} from "@hyper-elements/react";
import { aeropassTheme, COLORS, FONTS } from "./theme";
import { FLIGHT_DOSSIER } from "./data";
import {
  AirlineMasthead,
  EmailPolarWaypointTable,
  GateChangeBanner,
  SectionHeader,
  TelemetryMetric,
} from "./components";

export default function GateChangeAlertEmail() {
  const d = FLIGHT_DOSSIER;

  return (
    <Email
      theme={aeropassTheme}
      width={600}
      lang="en"
      title={`${d.flight.number} Gate Reassigned to ${d.gateDispatch.assignedGate} (${d.origin.iata} → ${d.destination.iata})`}
      previewText={`GATE CHANGE: ${d.flight.number} to ${d.destination.city} (${d.destination.iata}) now departs from Gate ${d.gateDispatch.assignedGate}. Boarding opens ${d.gateDispatch.boardingOpensLocal}.`}
      style={{
        backgroundColor: COLORS.paper,
        gap: 16,
      }}
    >
      <Section style={{ padding: [20, 12], gap: 16 }}>
        {/* 1. Airline Masthead */}
        <AirlineMasthead
          documentCode="OPS BULLETIN · GATE"
          subtitle={`${d.airline.alliance} · ${d.story.routeName} DISPATCH`}
        />

        {/* 2. Safety-Orange Gate Change Alert Banner */}
        <GateChangeBanner />

        {/* 3. Primary Boarding Pass Card */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 20,
            gap: 16,
          }}
        >
          <SectionHeader
            num="01"
            title="BOARDING PASS & CABIN ASSIGNMENT"
            rightTag={`TICKET ${d.ticketNumber}`}
            accentColor={COLORS.orange}
          />

          {/* Origin -> Destination Large IATA Row */}
          <Row
            stackOnMobile={false}
            style={{
              backgroundColor: "#F8F6EE",
              border: { width: 1, style: "solid", color: COLORS.borderSoft },
              padding: 16,
              alignItems: "center",
            }}
          >
            <Column style={{ width: "38%", gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted, fontWeight: 700 }}>
                ORIGIN · {d.origin.icao}
              </Text>
              <Heading level={1} style={{ fontSize: 38, fontWeight: 900, color: COLORS.ink }}>
                {d.origin.iata}
              </Heading>
              <Text style={{ fontFamily: FONTS.body, fontSize: 12, fontWeight: 700, color: COLORS.ink }}>
                {d.origin.city}
              </Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.inkSecondary }}>
                DEP {d.telemetry.departureLocalLabel}
              </Text>
            </Column>

            <Column style={{ width: "24%", alignItems: "center", gap: 4 }}>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 10,
                  fontWeight: 700,
                  color: COLORS.cobalt,
                  textAlign: "center",
                }}
              >
                {d.telemetry.totalRouteKm} KM
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  color: COLORS.orange,
                  textAlign: "center",
                }}
              >
                ───►
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 10,
                  color: COLORS.emerald,
                  fontWeight: 700,
                  textAlign: "center",
                }}
              >
                {d.telemetry.estimatedDurationLabel} ({d.telemetry.windDeltaLabel} wind)
              </Text>
            </Column>

            <Column style={{ width: "38%", alignItems: "end", gap: 2 }}>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 10,
                  color: COLORS.muted,
                  fontWeight: 700,
                  textAlign: "right",
                }}
              >
                DESTINATION · {d.destination.icao}
              </Text>
              <Heading
                level={1}
                style={{ fontSize: 38, fontWeight: 900, color: COLORS.ink, textAlign: "right" }}
              >
                {d.destination.iata}
              </Heading>
              <Text
                style={{
                  fontFamily: FONTS.body,
                  fontSize: 12,
                  fontWeight: 700,
                  color: COLORS.ink,
                  textAlign: "right",
                }}
              >
                {d.destination.displayName}
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 11,
                  color: COLORS.emerald,
                  fontWeight: 700,
                  textAlign: "right",
                }}
              >
                ARR {d.telemetry.estimatedArrivalLocalLabel}
              </Text>
            </Column>
          </Row>

          {/* 4-Column Boarding Grid */}
          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [10, 10],
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white }}>
                PASSENGER
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white }}>
                NEW GATE
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white }}>
                BOARDING
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white }}>
                SEAT / CABIN
              </TableCell>
            </TableRow>
            <TableRow style={{ backgroundColor: COLORS.surface }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 700 }}>
                {d.passenger.fullName}
                <LineBreak />
                <Span style={{ fontSize: 10, color: COLORS.cobalt }}>{d.passenger.tierStatus}</Span>
              </TableCell>
              <TableCell
                style={{
                  fontFamily: FONTS.heading,
                  fontSize: 20,
                  fontWeight: 900,
                  color: COLORS.orange,
                  backgroundColor: COLORS.orangeSoft,
                }}
              >
                {d.gateDispatch.assignedGate}
                <LineBreak />
                <Span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    color: COLORS.muted,
                    textDecoration: "line-through",
                  }}
                >
                  WAS {d.gateDispatch.previousGate}
                </Span>
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 700 }}>
                {d.gateDispatch.boardingOpensLocal}
                <LineBreak />
                <Span style={{ fontSize: 10, color: COLORS.orange }}>{d.passenger.boardingGroup}</Span>
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700 }}>
                {d.passenger.seat}
                <LineBreak />
                <Span style={{ fontSize: 10, color: COLORS.inkSecondary }}>{d.passenger.cabinClass}</Span>
              </TableCell>
            </TableRow>
          </Table>

          {/* Lounge & Fast-Track Strip */}
          <Column
            style={{
              backgroundColor: COLORS.cobaltSoft,
              border: { width: 1, style: "solid", color: COLORS.cobalt },
              padding: [10, 14],
              gap: 4,
            }}
          >
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, color: COLORS.cobalt }}>
              LOUNGE & TRANSIT ADVISORY
            </Text>
            <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: COLORS.ink }}>
              Your lounge (<Span style={{ fontWeight: 700 }}>{d.gateDispatch.loungeAccess}</Span>) is a{" "}
              <Span style={{ fontWeight: 700 }}>
                {d.story.loungeWalk.minutes}-minute walk ({d.story.loungeWalk.meters}m)
              </Span>{" "}
              from reassigned Gate{" "}
              <Span style={{ fontWeight: 700, color: COLORS.orange }}>{d.gateDispatch.assignedGate}</Span>. Priority
              boarding for {d.passenger.boardingGroup} closes at{" "}
              <Span style={{ fontWeight: 700 }}>{d.gateDispatch.gateClosesLocal}</Span>.
            </Text>
          </Column>

          {/* Primary Actions */}
          <Row style={{ gap: 12 }}>
            <Column>
              <Button href={`https://aeropass.helvetia.example/passes/${d.pnr}/wallet`}>
                Download Boarding Dossier
              </Button>
            </Column>
            <Column>
              <Button variant="ink" href={`https://aeropass.helvetia.example/map/${d.story.terminalMap.slug}`}>
                {d.story.terminalMap.label}
              </Button>
            </Column>
          </Row>
        </Column>

        {/* 4. Route Telemetry & Jet-Stream Wind */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 20,
            gap: 14,
          }}
        >
          <SectionHeader
            num="02"
            title={`COMPUTED ${d.story.routeName} TELEMETRY`}
            rightTag={`AZIMUTH ${d.telemetry.initialAzimuthDeg}° ${d.telemetry.initialCompass}`}
            accentColor={COLORS.cobalt}
          />

          <Row style={{ gap: 12 }}>
            <Column
              style={{
                backgroundColor: "#F8F6EE",
                padding: 12,
                border: { width: 1, style: "solid", color: COLORS.borderSoft },
              }}
            >
              <TelemetryMetric
                label={`${d.story.routeShort} ROUTE DIST`}
                value={`${d.telemetry.totalRouteKm.toLocaleString()} km`}
                subvalue={`${d.telemetry.totalRouteNm.toLocaleString()} NM (${d.computedWaypoints.length} fixes)`}
              />
            </Column>
            <Column
              style={{
                backgroundColor: "#F8F6EE",
                padding: 12,
                border: { width: 1, style: "solid", color: COLORS.borderSoft },
              }}
            >
              <TelemetryMetric
                label={`JET-STREAM ${d.telemetry.windWord}`}
                value={d.telemetry.avgWindLabel}
                subvalue={`Peak GS ${d.telemetry.peakGroundSpeedKt} kt at FL${d.telemetry.peakGsFlightLevel}`}
                highlight
              />
            </Column>
            <Column
              style={{
                backgroundColor: "#F8F6EE",
                padding: 12,
                border: { width: 1, style: "solid", color: COLORS.borderSoft },
              }}
            >
              <TelemetryMetric
                label={`NET CO2 (${d.telemetry.safBlendPct}% SAF)`}
                value={`${d.telemetry.netCo2Kg} kg`}
                subvalue={`-${d.telemetry.safReductionKg} kg SAF credit`}
              />
            </Column>
          </Row>

          <EmailPolarWaypointTable waypoints={d.computedWaypoints} />
        </Column>

        {/* 5. Checked Baggage ULD Container Manifest */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 20,
            gap: 12,
          }}
        >
          <SectionHeader
            num="03"
            title="CHECKED BAGGAGE & ULD CONTAINER MANIFEST"
            rightTag={`${d.baggageSummary.count} PCS · ${d.baggageSummary.totalBaggageKg} KG`}
            accentColor={COLORS.emerald}
          />

          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [8, 8],
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: "#F8F6EE" }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>IATA TAG</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>WEIGHT</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>HANDLING</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>LIVE STATUS</TableCell>
            </TableRow>
            {d.baggage.map((bag) => (
              <TableRow key={bag.tagNumber}>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    fontWeight: 700,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {bag.tagNumber}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {bag.weightKg} kg
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 10,
                    color: COLORS.orange,
                    fontWeight: 700,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {bag.priority}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 10,
                    color: COLORS.emerald,
                    fontWeight: 700,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {bag.status}
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </Column>

        {/* 6. Footer & BCBP String */}
        <Column
          style={{
            backgroundColor: COLORS.ink,
            color: COLORS.white,
            padding: 18,
            gap: 8,
          }}
        >
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#94A3B8" }}>
            IATA BCBP TELEMETRY PAYLOAD: {d.bcbpPayload}
          </Text>
          <Divider />
          <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: "#CBD5E1" }}>
            Helvetia Airlines AG · Operations Control {d.origin.name} ({d.origin.icao}). Need assistance?{" "}
            <Link
              href="https://aeropass.helvetia.example/concierge"
              style={{ color: COLORS.orange, fontWeight: 700 }}
            >
              Contact Summit Concierge
            </Link>{" "}
            or{" "}
            <Link
              href="https://aeropass.helvetia.example/alerts/preferences"
              style={{ color: "#FFFFFF" }}
            >
              manage dispatch notifications
            </Link>
            .
          </Text>
        </Column>
      </Section>
    </Email>
  );
}
