import React from "react";
import {
  Button,
  Column,
  Divider,
  Grid,
  Heading,
  LineBreak,
  Link,
  Page,
  Row,
  Section,
  Span,
  Table,
  TableCell,
  TableRow,
  Text,
} from "@hyper-elements/react";
import { aeropassTheme, COLORS, FONTS } from "./theme";
import { FLIGHT_DOSSIER, formatLatLon, signed } from "./data";
import {
  AirlineMasthead,
  AztecBarcodeSvg,
  GateChangeBanner,
  PolarGeodesicSvgMap,
  SectionHeader,
  TelemetryMetric,
} from "./components";

export default function FlightTelemetryPage() {
  const d = FLIGHT_DOSSIER;

  return (
    <Page
      theme={aeropassTheme}
      width={1140}
      lang="en"
      title={`AeroPass Flight Telemetry & Boarding Center · ${d.flight.number} (${d.origin.iata} → ${d.destination.iata})`}
      description={`Live ${d.story.routeName.toLowerCase()} flight plan, gate reassignment dispatch (${d.gateDispatch.previousGate} -> ${d.gateDispatch.assignedGate}), ULD baggage manifest, and IATA boarding dossier for PNR ${d.pnr}.`}
      style={{
        backgroundColor: COLORS.paper,
        gap: 24,
      }}
    >
      <Section style={{ padding: [28, 24], gap: 22 }}>
        {/* 1. Top Masthead */}
        <AirlineMasthead
          documentCode="AEROPASS // LIVE FLIGHT CENTER"
          subtitle={`${d.airline.alliance} · ${d.flight.date} · CALLSIGN ${d.airline.callsign}`}
        />

        {/* 2. Gate Reassignment Banner */}
        <GateChangeBanner />

        {/* 3. Hero Boarding & Route Split */}
        <Row style={{ gap: 20, alignItems: "stretch" }}>
          {/* Left: Route & Passenger Card */}
          <Column
            style={{
              flex: 2,
              backgroundColor: COLORS.surface,
              border: { width: 2, style: "solid", color: COLORS.ink },
              padding: 24,
              gap: 18,
            }}
          >
            <SectionHeader
              num="01"
              title={`GREAT-CIRCLE ${d.story.routeShort} ROUTE & CABIN TELEMETRY`}
              rightTag={`GREAT CIRCLE ${d.telemetry.directGreatCircleKm} KM · ROUTE ${d.telemetry.totalRouteKm} KM`}
              accentColor={COLORS.orange}
            />

            <Row stackOnMobile={false} style={{ alignItems: "center", justifyContent: "space-between" }}>
              <Column style={{ width: "36%", gap: 4 }}>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.muted, fontWeight: 700 }}>
                  DEPARTURE · {d.origin.icao} ({d.origin.terminal})
                </Text>
                <Heading level={1} style={{ fontSize: 56, fontWeight: 900, color: COLORS.ink, mobile: { fontSize: 34 } }}>
                  {d.origin.iata}
                </Heading>
                <Text style={{ fontFamily: FONTS.heading, fontSize: 16, fontWeight: 700 }}>
                  {d.origin.city}, {d.origin.country}
                </Text>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.inkSecondary }}>
                  STD {d.telemetry.departureLocalLabel} ({d.telemetry.departureUtcLabel})
                </Text>
              </Column>

              <Column style={{ width: "28%", alignItems: "center", gap: 6 }}>
                <Text
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    fontWeight: 700,
                    color: COLORS.white,
                    backgroundColor: COLORS.cobalt,
                    padding: [4, 10],
                  }}
                >
                  {d.flight.cruiseMach} · FL{d.telemetry.cruiseFlightLevel}
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 18,
                    fontWeight: 700,
                    color: COLORS.orange,
                  }}
                >
                  ══════►
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    fontWeight: 700,
                    color: COLORS.emerald,
                  }}
                >
                  {d.telemetry.estimatedDurationLabel} ({d.telemetry.windDeltaLabel} by {d.telemetry.windWord.toLowerCase()})
                </Text>
              </Column>

              <Column style={{ width: "36%", alignItems: "end", gap: 4 }}>
                <Text
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    color: COLORS.muted,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  ARRIVAL · {d.destination.icao} ({d.destination.terminal})
                </Text>
                <Heading
                  level={1}
                  style={{ fontSize: 56, fontWeight: 900, color: COLORS.ink, textAlign: "right", mobile: { fontSize: 34 } }}
                >
                  {d.destination.iata}
                </Heading>
                <Text
                  style={{
                    fontFamily: FONTS.heading,
                    fontSize: 16,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  {d.destination.displayName}, {d.destination.country}
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 12,
                    color: COLORS.emerald,
                    fontWeight: 700,
                    textAlign: "right",
                  }}
                >
                  ETA {d.telemetry.estimatedArrivalLocalLabel}
                </Text>
              </Column>
            </Row>

            <Grid
              columns={4}
              style={{
                gap: 12,
                backgroundColor: "#F8F6EE",
                padding: 16,
                border: { width: 1, style: "solid", color: COLORS.ink },
              }}
            >
              <TelemetryMetric
                label="REASSIGNED GATE"
                value={d.gateDispatch.assignedGate}
                subvalue={`Was ${d.gateDispatch.previousGate} · ${d.gateDispatch.concourse}`}
                highlight
              />
              <TelemetryMetric
                label="SEAT / CABIN"
                value={d.passenger.seat}
                subvalue={d.passenger.cabinClass}
              />
              <TelemetryMetric
                label="BOARDING GROUP"
                value={d.passenger.boardingGroup}
                subvalue={`Opens ${d.gateDispatch.boardingOpensLocal}`}
              />
              <TelemetryMetric
                label={d.telemetry.windWord === "TAILWIND" ? "TAILWIND SAVING" : "HEADWIND PENALTY"}
                value={`${d.telemetry.windDeltaLabel.replace("m", "")} MIN`}
                subvalue={`vs still air · ${d.telemetry.avgWindLabel} avg jet`}
              />
            </Grid>
          </Column>

          {/* Right: Scannable IATA BCBP Aztec Boarding Stub */}
          <Column
            style={{
              flex: 1,
              backgroundColor: COLORS.ink,
              color: COLORS.white,
              border: { width: 2, style: "solid", color: COLORS.ink },
              padding: 24,
              justifyContent: "space-between",
              gap: 14,
            }}
          >
            <Column style={{ gap: 6 }}>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 11,
                  fontWeight: 700,
                  color: COLORS.orange,
                  letterSpacing: 1.2,
                }}
              >
                IATA BCBP DIGITAL STUB
              </Text>
              <Heading level={2} style={{ fontSize: 22, color: COLORS.white }}>
                {d.passenger.fullName}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8" }}>
                {d.passenger.tierStatus} · {d.passenger.frequentFlyerNumber}
              </Text>
            </Column>

            <Row
              stackOnMobile={false}
              style={{
                backgroundColor: COLORS.white,
                padding: 14,
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <Column style={{ flex: "none" }}>
                <AztecBarcodeSvg size={132} dark={false} />
              </Column>
              <Column style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>
                  PNR / SEQ
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.heading,
                    fontSize: 20,
                    fontWeight: 900,
                    color: COLORS.ink,
                  }}
                >
                  {d.pnr} / {d.sequenceNumber}
                </Text>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>
                  FAST TRACK
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    fontWeight: 700,
                    color: COLORS.orange,
                  }}
                >
                  {d.gateDispatch.securityFastTrack}
                </Text>
              </Column>
            </Row>

            <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: "#94A3B8" }}>
              ETKT: {d.ticketNumber} · MEAL: {d.passenger.mealCode}
            </Text>
          </Column>
        </Row>

        {/* 4. Route Map & Waypoint Navigation Log */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 24,
            gap: 18,
          }}
        >
          <SectionHeader
            num="02"
            title={`${d.story.routeName} VECTOR TRAJECTORY & WAYPOINT NAVIGATION LOG`}
            rightTag={`INITIAL TRUE BEARING ${d.telemetry.initialAzimuthDeg}° · PEAK LAT ${d.telemetry.peakLatDeg}°N (${d.telemetry.peakLatCode})`}
            accentColor={COLORS.cobalt}
          />

          {/* A full-width map on desktop; a phone-width copy on phones, so the page never scrolls sideways. */}
          <Column hidden={{ mobile: true }}>
            <PolarGeodesicSvgMap width={1040} height={260} dark={false} />
          </Column>
          <Column hidden={{ desktop: true }}>
            <PolarGeodesicSvgMap width={290} height={84} dark={false} />
          </Column>

          <Row stackOnMobile={false} style={{ justifyContent: "space-between" }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.inkSecondary }}>
              <Span style={{ color: COLORS.orange, fontWeight: 700 }}>■ SOLID ARC:</Span> Flown route (
              {d.telemetry.totalRouteKm.toLocaleString()} km via {d.story.routeVia})
            </Text>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.muted }}>
              <Span style={{ fontWeight: 700 }}>─ GREY CHORD:</Span> Flat chart chord
              {d.story.referenceParallel ? (
                <>
                  {" · "}
                  <Span style={{ color: COLORS.cobalt, fontWeight: 700 }}>─ COBALT LINE:</Span>{" "}
                  {d.story.referenceParallel.label}
                </>
              ) : null}
            </Text>
          </Row>

          {/* Phones get a 3-column flight log; the 7-column one would squeeze to a letter per line. */}
          <Table
            hidden={{ desktop: true }}
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [8, 8],
              border: { width: 2, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white }}>FIX</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white, textAlign: "right" }}>
                GS (WIND)
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white, textAlign: "right" }}>
                KM · UTC
              </TableCell>
            </TableRow>
            {d.computedWaypoints.map((wp, idx) => (
              <TableRow key={`m-${wp.code}`} style={{ backgroundColor: idx % 2 === 0 ? COLORS.surface : "#F8F6EE" }}>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700 }}>
                  {wp.code}
                  <LineBreak />
                  <Span style={{ fontWeight: 400, fontSize: 10, color: COLORS.muted }}>
                    FL{wp.flightLevel}
                    {wp.tag ? ` · ${wp.tag}` : ""}
                  </Span>
                </TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, color: COLORS.emerald, textAlign: "right" }}>
                  {wp.groundSpeedKt} kt
                  <LineBreak />
                  <Span style={{ fontWeight: 400, fontSize: 10 }}>({signed(wp.windComponentKt)})</Span>
                </TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, textAlign: "right" }}>
                  {wp.crossingTimeUtc}
                  <LineBreak />
                  <Span style={{ fontWeight: 400, fontSize: 10, color: COLORS.muted }}>
                    {wp.cumulativeKm.toLocaleString()} km
                  </Span>
                </TableCell>
              </TableRow>
            ))}
          </Table>

          <Table
            hidden={{ mobile: true }}
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [10, 12],
              border: { width: 2, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white }}>
                WAYPOINT
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white }}>
                FIR / CONTROL SECTOR
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white }}>
                COORDINATES
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white, textAlign: "right" }}>
                LEVEL / OAT
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white, textAlign: "right" }}>
                TAS / WIND / GS
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white, textAlign: "right" }}>
                CUMULATIVE / PROGRESS
              </TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white, textAlign: "right" }}>
                EST. CROSSING
              </TableCell>
            </TableRow>
            {d.computedWaypoints.map((wp, idx) => (
              <TableRow
                key={wp.code}
                style={{
                  backgroundColor: idx % 2 === 0 ? COLORS.surface : "#F8F6EE",
                }}
              >
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 12,
                    fontWeight: 700,
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.code}{" "}
                  {wp.tag ? <Span style={{ color: COLORS.cobalt, fontSize: 10 }}>[{wp.tag}]</Span> : null}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 12,
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.name} · <Span style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>{wp.fir}</Span>
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    color: COLORS.inkSecondary,
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {formatLatLon(wp.lat, wp.lon)}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  FL{wp.flightLevel} ({wp.outsideTempC}°C)
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    textAlign: "right",
                    color: COLORS.emerald,
                    fontWeight: 700,
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.trueAirspeedKt} {wp.windComponentKt >= 0 ? "+" : "−"} {Math.abs(wp.windComponentKt)} ={" "}
                  {wp.groundSpeedKt} kt
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.cumulativeKm.toLocaleString()} km ({wp.progressPct}%)
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 11,
                    fontWeight: 700,
                    textAlign: "right",
                    border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.crossingTimeUtc}
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </Column>

        {/* 5. Bottom Two-Column Split: Baggage ULD Manifest + Fare & Carbon Ledger */}
        <Row style={{ gap: 20, alignItems: "stretch" }}>
          <Column
            style={{
              flex: 1,
              backgroundColor: COLORS.surface,
              border: { width: 2, style: "solid", color: COLORS.ink },
              padding: 24,
              gap: 14,
            }}
          >
            <SectionHeader
              num="03"
              title="BAGGAGE ULD TELEMETRY & TERMINAL TRANSIT"
              rightTag={`TOTAL ${d.baggageSummary.totalBaggageKg} / ${d.baggageSummary.allowanceKg} KG`}
              accentColor={COLORS.emerald}
            />

            <Table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                cellPadding: [9, 10],
                border: { width: 1, style: "solid", color: COLORS.ink },
              }}
            >
              <TableRow header style={{ backgroundColor: "#F8F6EE" }}>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>TAG NUMBER</TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>WEIGHT</TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>ULD CONTAINER STATUS</TableCell>
              </TableRow>
              {d.baggage.map((b) => (
                <TableRow key={b.tagNumber}>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 700,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {b.tagNumber}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {b.weightKg} kg
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      color: COLORS.emerald,
                      fontWeight: 700,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {b.status}
                  </TableCell>
                </TableRow>
              ))}
            </Table>

            <Column
              style={{
                backgroundColor: "#F8F6EE",
                padding: 14,
                border: { width: 1, style: "solid", color: COLORS.borderSoft },
                gap: 6,
              }}
            >
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, color: COLORS.ink }}>
                {d.story.arrivalNote.title}
              </Text>
              <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: COLORS.inkSecondary }}>
                {d.story.arrivalNote.beforeContainer}{" "}
                <Span style={{ fontFamily: FONTS.mono, fontWeight: 700 }}>{d.baggage[0].containerId}</Span>{" "}
                {d.story.arrivalNote.afterContainer}
              </Text>
            </Column>
          </Column>

          <Column
            style={{
              flex: 1,
              backgroundColor: COLORS.surface,
              border: { width: 2, style: "solid", color: COLORS.ink },
              padding: 24,
              gap: 14,
            }}
          >
            <SectionHeader
              num="04"
              title="IATA E-TICKET RECEIPT & SAF CARBON LEDGER"
              rightTag={`TOTAL ${d.financials.currency} ${d.financials.totalChf.toFixed(2)}`}
              accentColor={COLORS.ink}
            />

            <Table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                cellPadding: [8, 10],
                border: { width: 1, style: "solid", color: COLORS.ink },
              }}
            >
              <TableRow header style={{ backgroundColor: "#F8F6EE" }}>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>CODE</TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10 }}>DESCRIPTION</TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, textAlign: "right" }}>
                  AMOUNT (CHF)
                </TableCell>
              </TableRow>
              {d.fareItems.map((item) => (
                <TableRow key={item.code}>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 700,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {item.code}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.body,
                      fontSize: 11,
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {item.label}
                  </TableCell>
                  <TableCell
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 700,
                      textAlign: "right",
                      border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                    }}
                  >
                    {item.amountChf.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow footer style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white }}>
                  TOTAL
                </TableCell>
                <TableCell style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.white }}>
                  PAID · {d.story.payment}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 12,
                    fontWeight: 700,
                    color: COLORS.orange,
                    textAlign: "right",
                  }}
                >
                  CHF {d.financials.totalChf.toFixed(2)}
                </TableCell>
              </TableRow>
            </Table>

            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.emerald }}>
              CARBON LEDGER: Gross {d.telemetry.grossCo2Kg} kg CO₂ − {d.telemetry.safReductionKg} kg ({d.telemetry.safBlendPct}% SAF
              blend × {d.telemetry.safLifecycleReductionPct}% lifecycle cut) = Net {d.telemetry.netCo2Kg} kg CO₂ allocated.
            </Text>
          </Column>
        </Row>
      </Section>
    </Page>
  );
}
