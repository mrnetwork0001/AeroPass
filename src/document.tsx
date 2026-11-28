import React from "react";
import {
  Column,
  Document,
  Grid,
  Heading,
  PageFooter,
  PageHeader,
  PageNumber,
  Row,
  Span,
  Table,
  TableCell,
  TableRow,
  Text,
} from "@hyper-elements/react";
import { aeropassTheme, COLORS, FONTS } from "./theme";
import { FLIGHT_DOSSIER, signed } from "./data";
import {
  AztecBarcodeSvg,
  PolarGeodesicSvgMap,
  SectionHeader,
  TelemetryMetric,
} from "./components";

export default function BoardingDossierDocument() {
  const d = FLIGHT_DOSSIER;

  return (
    <Document
      theme={aeropassTheme}
      size="A4"
      margin={32}
      lang="en"
      title={`AeroPass Boarding Dossier & IATA Receipt · ${d.pnr}`}
      style={{
        backgroundColor: COLORS.paper,
      }}
    >
      <PageHeader
        style={{
          padding: [0, 0, 8, 0],
          border: { bottom: { width: 2, style: "solid", color: COLORS.ink } },
        }}
      >
        <Row stackOnMobile={false} style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.ink }}>
            + {d.airline.name} · FLIGHT {d.flight.number} ({d.origin.iata} TO {d.destination.iata}) · {d.flight.date}
          </Text>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 9,
              fontWeight: 600,
              color: COLORS.orange,
              textAlign: "right",
            }}
          >
            PNR {d.pnr} · ETKT {d.ticketNumber} · GATE {d.gateDispatch.assignedGate}
          </Text>
        </Row>
      </PageHeader>

      <PageFooter
        style={{
          padding: [8, 0, 0, 0],
          border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
        }}
      >
        <Row stackOnMobile={false} style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 8, color: COLORS.muted }}>
            IATA BCBP: {d.bcbpPayload}
          </Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.ink, textAlign: "right" }}>
            DOSSIER PAGE <PageNumber /> OF <PageNumber total />
          </Text>
        </Row>
      </PageFooter>

      {/* ——— PAGE 1: BOARDING PASS DOSSIER & ROUTE BRIEF ——— */}
      <Document.Page style={{ gap: 14 }}>
        {/* Gate Reassignment Strip */}
        <Column
          style={{
            backgroundColor: COLORS.orange,
            color: COLORS.white,
            padding: [10, 14],
            border: { width: 2, style: "solid", color: COLORS.ink },
            gap: 2,
          }}
        >
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white }}>
            OPERATIONAL GATE CHANGE NOTICE · {d.gateDispatch.concourse}
          </Text>
          <Text style={{ fontFamily: FONTS.heading, fontSize: 16, fontWeight: 900, color: COLORS.white }}>
            GATE REASSIGNED: {d.gateDispatch.previousGate} TO {d.gateDispatch.assignedGate} · BOARDING OPENS{" "}
            {d.gateDispatch.boardingOpensLocal} ({d.passenger.boardingGroup})
          </Text>
        </Column>

        {/* Primary Boarding Pass Coupon */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 16,
            gap: 12,
          }}
        >
          <SectionHeader
            num="01"
            title="IATA BAR-CODED BOARDING PASS & CABIN COUPON"
            rightTag={`SEQ ${d.sequenceNumber} · ${d.passenger.tierStatus}`}
            accentColor={COLORS.orange}
          />

          <Row stackOnMobile={false} style={{ gap: 14, alignItems: "center" }}>
            <Column style={{ flex: 2, gap: 10 }}>
              <Row stackOnMobile={false} style={{ alignItems: "center" }}>
                <Column style={{ flex: 2 }}>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: COLORS.muted }}>
                    FROM · {d.origin.icao}
                  </Text>
                  <Heading level={1} style={{ fontSize: 34, fontWeight: 900 }}>
                    {d.origin.iata}
                  </Heading>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 11, fontWeight: 600 }}>
                    {d.origin.city} ({d.origin.terminal})
                  </Text>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.inkSecondary }}>
                    STD {d.telemetry.departureLocalLabel}
                  </Text>
                </Column>

                <Column style={{ flex: 1, alignItems: "center" }}>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.cobalt }}>
                    {d.telemetry.totalRouteKm} KM
                  </Text>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, color: COLORS.orange }}>
                    FL{d.telemetry.cruiseFlightLevel} · {d.flight.cruiseMach.replace(" ", "")}
                  </Text>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: COLORS.emerald, fontWeight: 600 }}>
                    {d.telemetry.estimatedDurationLabel}
                  </Text>
                </Column>

                <Column style={{ flex: 2, alignItems: "end" }}>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: COLORS.muted, textAlign: "right" }}>
                    TO · {d.destination.icao}
                  </Text>
                  <Heading level={1} style={{ fontSize: 34, fontWeight: 900, textAlign: "right" }}>
                    {d.destination.iata}
                  </Heading>
                  <Text style={{ fontFamily: FONTS.body, fontSize: 11, fontWeight: 600, textAlign: "right" }}>
                    {d.destination.city} ({d.destination.terminal})
                  </Text>
                  <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.emerald, textAlign: "right" }}>
                    ETA {d.telemetry.estimatedArrivalLocalLabel}
                  </Text>
                </Column>
              </Row>

              {/* A Row, not a Grid: the passenger's name gets the widest column. */}
              <Row
                stackOnMobile={false}
                style={{
                  gap: 8,
                  backgroundColor: "#F8F6EE",
                  padding: 10,
                  border: { width: 1, style: "solid", color: COLORS.ink },
                }}
              >
                <Column style={{ flex: 1.7 }}>
                  <TelemetryMetric compact label="PASSENGER" value={d.passengerShortName} subvalue={d.passenger.cabinClass} />
                </Column>
                <Column style={{ flex: 1 }}>
                  <TelemetryMetric compact label="NEW GATE" value={d.gateDispatch.assignedGate} subvalue={`Was ${d.gateDispatch.previousGate}`} highlight />
                </Column>
                <Column style={{ flex: 1.2 }}>
                  <TelemetryMetric compact label="SEAT" value={d.passenger.seat} subvalue={d.passenger.seatLabel} />
                </Column>
                <Column style={{ flex: 1.2 }}>
                  <TelemetryMetric compact label="GROUP" value={d.passenger.boardingGroup} subvalue={`Close ${d.gateDispatch.gateClosesLocal}`} />
                </Column>
              </Row>
            </Column>

            {/* Right Perforated Barcode Box */}
            <Column
              style={{
                flex: 1,
                backgroundColor: "#F8F6EE",
                border: { width: 1, style: "solid", color: COLORS.ink },
                padding: 12,
                alignItems: "center",
                gap: 6,
              }}
            >
              <AztecBarcodeSvg size={112} dark={false} />
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.ink }}>
                PNR {d.pnr} · SEQ {d.sequenceNumber}
              </Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 8, color: COLORS.orange, fontWeight: 600 }}>
                {d.gateDispatch.securityFastTrack}
              </Text>
            </Column>
          </Row>
        </Column>

        {/* Route Map */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 14,
            gap: 8,
          }}
        >
          <SectionHeader
            num="02"
            title={`${d.story.routeShort} ROUTE & WAYPOINT FLIGHT PLAN`}
            rightTag={`AZIMUTH ${d.telemetry.initialAzimuthDeg}° · ${d.telemetry.windWord} ${d.telemetry.avgWindLabel.toUpperCase()}`}
            accentColor={COLORS.cobalt}
          />
          <PolarGeodesicSvgMap width={499} height={145} dark={false} />

          <Table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              cellPadding: [5, 6],
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white }}>FIX</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white }}>SECTOR / FIR</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>FL</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>GS (WIND)</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 8, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>DIST / UTC</TableCell>
            </TableRow>
            {d.computedWaypoints.map((wp) => (
              <TableRow key={wp.code}>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 8,
                    fontWeight: 600,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.code}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 8,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.name} ({wp.fir})
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 8,
                    textAlign: "right",
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  FL{wp.flightLevel}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 8,
                    color: COLORS.emerald,
                    fontWeight: 600,
                    textAlign: "right",
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.groundSpeedKt} kt ({signed(wp.windComponentKt)})
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 8,
                    textAlign: "right",
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {wp.cumulativeKm} km · {wp.crossingTimeUtc}
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </Column>
      </Document.Page>

      {/* ——— PAGE 2: IATA E-TICKET TAX RECEIPT & SAF CARBON STATEMENT ——— */}
      <Document.Page style={{ gap: 16 }}>
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 18,
            gap: 14,
          }}
        >
          <SectionHeader
            num="03"
            title="IATA E-TICKET PASSENGER RECEIPT & FARE CONSTRUCTION"
            rightTag={`ISSUED ${d.issueDateUtc}`}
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
            <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white }}>CODE</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white }}>CATEGORY</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white }}>FARE & TAX COMPONENT</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600, color: COLORS.white, textAlign: "right" }}>
                AMOUNT (CHF)
              </TableCell>
            </TableRow>
            {d.fareItems.map((item) => (
              <TableRow key={item.code}>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 10,
                    fontWeight: 600,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {item.code}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 9,
                    color: COLORS.muted,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {item.category}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 10,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {item.label}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 10,
                    fontWeight: 600,
                    textAlign: "right",
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {item.amountChf.toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
            <TableRow footer style={{ backgroundColor: "#F8F6EE" }}>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600 }}>TOTAL</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600 }}>PAID</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600 }}>
                {d.story.payment} · ENDORSEMENT: {d.story.endorsement}
              </TableCell>
              <TableCell
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 11,
                  fontWeight: 600,
                  color: COLORS.orange,
                  textAlign: "right",
                }}
              >
                CHF {d.financials.totalChf.toFixed(2)}
              </TableCell>
            </TableRow>
          </Table>
        </Column>

        {/* Checked Baggage & Lounge Voucher */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 18,
            gap: 12,
          }}
        >
          <SectionHeader
            num="04"
            title="CHECKED BAGGAGE ULD MANIFEST & LOUNGE ENTITLEMENT"
            rightTag={`${d.baggageSummary.count} PIECES · ${d.baggageSummary.totalBaggageKg} KG`}
            accentColor={COLORS.emerald}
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
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600 }}>TAG NUMBER</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600 }}>WEIGHT</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600 }}>PRIORITY TIER</TableCell>
              <TableCell style={{ fontFamily: FONTS.mono, fontSize: 9, fontWeight: 600 }}>CONTAINER / HOLD STATUS</TableCell>
            </TableRow>
            {d.baggage.map((b) => (
              <TableRow key={b.tagNumber}>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 10,
                    fontWeight: 600,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {b.tagNumber}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 10,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {b.weightKg} kg
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 9,
                    color: COLORS.orange,
                    fontWeight: 600,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {b.priority}
                </TableCell>
                <TableCell
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 9,
                    color: COLORS.emerald,
                    fontWeight: 600,
                    border: { top: { width: 1, style: "solid", color: COLORS.borderSoft } },
                  }}
                >
                  {b.status}
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </Column>

        {/* Carbon & SAF statement */}
        <Column
          style={{
            backgroundColor: COLORS.surface,
            border: { width: 2, style: "solid", color: COLORS.ink },
            padding: 18,
            gap: 12,
          }}
        >
          <SectionHeader
            num="05"
            title="CARBON FOOTPRINT & SUSTAINABLE AVIATION FUEL (SAF) STATEMENT"
            rightTag={`REF #SAF-2026-${d.flight.number.replace(" ", "")}-${d.sequenceNumber}`}
            accentColor={COLORS.cobalt}
          />
          <Grid
            columns={3}
            style={{
              gap: 12,
              backgroundColor: "#F8F6EE",
              padding: 12,
              border: { width: 1, style: "solid", color: COLORS.ink },
            }}
          >
            <TelemetryMetric
              label="GROSS CO2"
              value={`${d.telemetry.grossCo2Kg} kg`}
              subvalue={`${d.telemetry.totalRouteKm} km · ${d.flight.aircraftType.replace("AIRBUS ", "")} ${d.story.cabinCo2Label}`}
            />
            <TelemetryMetric
              label={`${d.telemetry.safBlendPct}% SAF BLEND CREDIT`}
              value={`-${d.telemetry.safReductionKg} kg`}
              subvalue={`${d.telemetry.safLifecycleReductionPct}% lifecycle cut per tonne of SAF`}
              highlight
            />
            <TelemetryMetric
              label="NET ALLOCATED CO2"
              value={`${d.telemetry.netCo2Kg} kg`}
              subvalue="Scope 3 Corporate Travel Ready"
            />
          </Grid>
          <Text style={{ fontFamily: FONTS.body, fontSize: 10, color: COLORS.inkSecondary }}>
            Methodology (illustrative): flown route distance ({d.telemetry.totalRouteKm.toLocaleString()} km) × 0.072 kg
            CO₂ per economy seat-km × {d.story.cabinCo2Factor} {d.story.cabinCo2Label} factor, less a{" "}
            {d.telemetry.safBlendPct}% Sustainable Aviation Fuel (SAF) blend uplifted at {d.origin.name} (
            {d.origin.icao}) at a {d.telemetry.safLifecycleReductionPct}%
            lifecycle CO₂ reduction per tonne of SAF.
          </Text>
        </Column>
      </Document.Page>
    </Document>
  );
}
