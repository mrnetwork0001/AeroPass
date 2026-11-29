import React from "react";
import {
  Canvas,
  Column,
  Heading,
  Row,
  Span,
  Text,
} from "@hyper-elements/react";
import { aeropassTheme, COLORS, FONTS } from "./theme";
import { FLIGHT_DOSSIER } from "./data";
import { AztecBarcodeSvg, PolarGeodesicSvgMap } from "./components";

export default function BoardingRouteCanvas() {
  const d = FLIGHT_DOSSIER;

  return (
    <Canvas
      theme={aeropassTheme}
      width={1200}
      height={630}
      lang="en"
      title={`AeroPass Flight Card · ${d.flight.number} (${d.origin.iata} to ${d.destination.iata})`}
      style={{
        backgroundColor: COLORS.ink,
        color: COLORS.white,
        padding: 40,
        gap: 20,
        justifyContent: "space-between",
      }}
    >
      {/* Top Bar: Airline + Operational Gate Alert Pill */}
      <Row
        stackOnMobile={false}
        style={{
          alignItems: "center",
          border: { bottom: { width: 2, style: "solid", color: "#334155" } },
          padding: [0, 0, 14, 0],
        }}
      >
        <Column style={{ flex: 2, gap: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.heading,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 1.5,
              color: COLORS.white,
            }}
          >
            <Span
              style={{
                backgroundColor: COLORS.orange,
                color: COLORS.white,
                fontFamily: FONTS.mono,
                fontWeight: 600,
              }}
            >
              {"\u00a0+\u00a0"}
            </Span>
            {"\u00a0\u00a0"}
            {d.airline.name} · {d.flight.number} · {d.flight.aircraftType}
          </Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 12, color: "#94A3B8" }}>
            {d.story.routeName} TELEMETRY CARD · {d.flight.date} · REG {d.flight.registration}
          </Text>
        </Column>

        <Column
          style={{
            flex: 1,
            backgroundColor: COLORS.orange,
            padding: [8, 14],
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 12,
              fontWeight: 600,
              color: COLORS.white,
              letterSpacing: 1,
            }}
          >
            GATE {d.gateDispatch.previousGate} TO {d.gateDispatch.assignedGate} · BOARDING{" "}
            {d.gateDispatch.boardingOpensLocal}
          </Text>
        </Column>
      </Row>

      {/* Center Split: Route & Map (Left) + Boarding Stub (Right) */}
      <Row stackOnMobile={false} style={{ gap: 24, alignItems: "stretch" }}>
        <Column style={{ width: 760, gap: 14, justifyContent: "space-between" }}>
          <Row stackOnMobile={false} style={{ alignItems: "center" }}>
            <Column style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8" }}>
                ORIGIN · {d.origin.icao} ({d.origin.terminal})
              </Text>
              <Heading level={1} style={{ fontSize: 64, fontWeight: 900, color: COLORS.white }}>
                {d.origin.iata}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 13, color: "#CBD5E1" }}>
                {d.origin.city} · DEP {d.telemetry.departureLocalLabel}
              </Text>
            </Column>

            <Column style={{ flex: 1, alignItems: "center", gap: 4 }}>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.orange,
                }}
              >
                {d.telemetry.totalRouteKm.toLocaleString()} KM {d.story.routeShort} ROUTE
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 13,
                  fontWeight: 600,
                  color: COLORS.white,
                  backgroundColor: "#1E293B",
                  padding: [4, 10],
                }}
              >
                FL{d.telemetry.cruiseFlightLevel} · MACH {d.flight.cruiseMach.replace("M ", "")}
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#34D399",
                }}
              >
                {d.telemetry.estimatedDurationLabel} ({d.telemetry.windDeltaLabel} {d.telemetry.windWord})
              </Text>
            </Column>

            <Column style={{ flex: 1, alignItems: "end", gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8", textAlign: "right" }}>
                DESTINATION · {d.destination.icao} ({d.destination.terminal})
              </Text>
              <Heading level={1} style={{ fontSize: 64, fontWeight: 900, color: COLORS.white, textAlign: "right" }}>
                {d.destination.iata}
              </Heading>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 13, color: "#34D399", textAlign: "right" }}>
                {d.destination.city} · ETA {d.telemetry.estimatedArrivalLocalLabel}
              </Text>
            </Column>
          </Row>

          <PolarGeodesicSvgMap width={760} height={225} dark={true} />
        </Column>

        {/* Right: High-Contrast Alabaster Boarding Pass Coupon */}
        <Column
          style={{
            width: 336,
            backgroundColor: COLORS.paper,
            color: COLORS.ink,
            padding: 22,
            justifyContent: "space-between",
            border: { width: 2, style: "solid", color: COLORS.orange },
          }}
        >
          <Column style={{ gap: 6 }}>
            <Text
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: 600,
                color: COLORS.orange,
                letterSpacing: 1,
              }}
            >
              BOARDING COUPON · {d.passenger.boardingGroup}
            </Text>
            <Heading level={2} style={{ fontSize: 24, fontWeight: 900, color: COLORS.ink }}>
              {d.passenger.fullName}
            </Heading>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.cobalt, fontWeight: 600 }}>
              {d.passenger.tierStatus}
            </Text>
          </Column>

          <Row
            stackOnMobile={false}
            style={{
              backgroundColor: COLORS.white,
              border: { width: 1, style: "solid", color: COLORS.ink },
              padding: 12,
            }}
          >
            <Column style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>NEW GATE</Text>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 28, fontWeight: 900, color: COLORS.orange }}>
                {d.gateDispatch.assignedGate}
              </Text>
            </Column>
            <Column style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>SEAT</Text>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 28, fontWeight: 900, color: COLORS.ink }}>
                {d.passenger.seat}
              </Text>
            </Column>
            <Column style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.muted }}>PNR</Text>
              <Text style={{ fontFamily: FONTS.heading, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>
                {d.pnr}
              </Text>
            </Column>
          </Row>

          <Row stackOnMobile={false} style={{ alignItems: "center", gap: 12 }}>
            <Column style={{ width: 112 }}>
              <AztecBarcodeSvg size={112} dark={false} />
            </Column>
            <Column style={{ flex: 1, gap: 3 }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 600, color: COLORS.ink }}>
                {d.passenger.cabinClass}
              </Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.inkSecondary }}>
                SEQ {d.sequenceNumber} · {d.baggageSummary.count} PC{d.baggageSummary.count === 1 ? "" : "S"} ({d.baggageSummary.totalBaggageKg} KG)
              </Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.emerald, fontWeight: 600 }}>
                {d.telemetry.safBlendPct}% SAF · {d.telemetry.netCo2Kg} KG CO2
              </Text>
            </Column>
          </Row>
        </Column>
      </Row>

      {/* Bottom Telemetry Strip */}
      <Row
        stackOnMobile={false}
        style={{
          border: { top: { width: 1, style: "solid", color: "#334155" } },
          padding: [12, 0, 0, 0],
        }}
      >
        <Column style={{ flex: 3 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: "#94A3B8" }}>
            WAYPOINTS:{" "}
            {d.computedWaypoints
              .map((w) => (w.code === d.telemetry.peakLatCode ? `${w.code} (${w.lat}°N)` : w.code))
              .join(" TO ")}
          </Text>
        </Column>
        <Column style={{ flex: 2 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: COLORS.orange, fontWeight: 600, textAlign: "right" }}>
            PEAK GS {d.telemetry.peakGroundSpeedKt} KT · CRUISE {d.flight.cruiseMach} · ETKT {d.ticketNumber}
          </Text>
        </Column>
      </Row>
    </Canvas>
  );
}
