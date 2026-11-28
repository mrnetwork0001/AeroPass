import React from "react";
import {
  Circle,
  Column,
  Heading,
  Line,
  Path,
  Polygon,
  Rect,
  Row,
  Span,
  Svg,
  Table,
  TableCell,
  TableRow,
  Text,
} from "@hyper-elements/react";
import { COLORS, FONTS } from "./theme";
import { FLIGHT_DOSSIER, signed, type ComputedWaypoint } from "./data";

/**
 * Swiss-grid numbered section divider used across Email, Page, Document, and Canvas.
 */
export function SectionHeader({
  num,
  title,
  rightTag,
  accentColor = COLORS.ink,
}: {
  num: string;
  title: string;
  rightTag?: string;
  accentColor?: string;
}) {
  return (
    <Column
      style={{
        border: { top: { width: 2, style: "solid", color: COLORS.ink } },
        padding: [10, 0, 4, 0],
      }}
    >
      <Row stackOnMobile={false} style={{ alignItems: "center" }}>
        <Column style={{ flex: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: COLORS.ink,
            }}
          >
            <Span style={{ color: accentColor, fontWeight: 600 }}>[{num}]</Span> {title}
          </Text>
        </Column>
        {rightTag ? (
          <Column style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: 1,
                color: COLORS.muted,
                textAlign: "right",
              }}
            >
              {rightTag}
            </Text>
          </Column>
        ) : null}
      </Row>
    </Column>
  );
}

/**
 * Compact key-value telemetry cell for Swiss grid tables and cards.
 */
export function TelemetryMetric({
  label,
  value,
  subvalue,
  highlight = false,
  dark = false,
  compact = false,
}: {
  label: string;
  value: string;
  subvalue?: string;
  highlight?: boolean;
  dark?: boolean;
  /** A smaller value, for narrow cells such as the A4 boarding coupon. */
  compact?: boolean;
}) {
  const labelColor = dark ? "#94A3B8" : COLORS.muted;
  const valueColor = highlight ? COLORS.orange : dark ? COLORS.white : COLORS.ink;
  const subColor = dark ? "#CBD5E1" : COLORS.inkSecondary;

  return (
    <Column style={{ gap: 3 }}>
      <Text
        style={{
          fontFamily: FONTS.mono,
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: labelColor,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: FONTS.heading,
          fontSize: compact ? 15 : 20,
          fontWeight: 900,
          lineHeight: 1.15,
          color: valueColor,
        }}
      >
        {value}
      </Text>
      {subvalue ? (
        <Text
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            color: subColor,
          }}
        >
          {subvalue}
        </Text>
      ) : null}
    </Column>
  );
}

/**
 * Helvetia Airlines Swiss Masthead with PNR & Summit Gold Status Badge.
 */
export function AirlineMasthead({
  documentCode,
  subtitle,
}: {
  documentCode: string;
  subtitle: string;
}) {
  const d = FLIGHT_DOSSIER;
  return (
    <Column
      style={{
        backgroundColor: COLORS.ink,
        color: COLORS.white,
        padding: [18, 24],
        gap: 12,
      }}
    >
      <Row style={{ alignItems: "center" }}>
        <Column style={{ flex: 2, gap: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.heading,
              fontSize: 18,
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
              {" + "}
            </Span>{" "}
            {d.airline.name} · {d.flight.number}
          </Text>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              color: "#94A3B8",
              letterSpacing: 0.8,
            }}
          >
            {subtitle} · {d.flight.aircraftType} ({d.flight.registration})
          </Text>
        </Column>
        <Column style={{ flex: 1, alignItems: "end", gap: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 600,
              color: COLORS.orange,
              letterSpacing: 1,
              textAlign: "right",
            }}
          >
            {documentCode}
          </Text>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 12,
              fontWeight: 600,
              color: COLORS.white,
              textAlign: "right",
            }}
          >
            PNR: {d.pnr} · SEQ {d.sequenceNumber}
          </Text>
        </Column>
      </Row>
    </Column>
  );
}

/**
 * High-contrast gate reassignment banner (old gate struck through, new gate, boarding time).
 */
export function GateChangeBanner() {
  const d = FLIGHT_DOSSIER;
  return (
    <Column
      style={{
        backgroundColor: COLORS.orange,
        color: COLORS.white,
        padding: [16, 22],
        border: { width: 2, style: "solid", color: COLORS.ink },
        gap: 6,
      }}
    >
      <Row style={{ alignItems: "center", gap: 12 }}>
        <Column style={{ flex: 3, gap: 2 }}>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 1.2,
              color: COLORS.white,
            }}
          >
            {d.gateDispatch.status}
          </Text>
          <Heading
            level={2}
            style={{
              fontSize: 22,
              fontWeight: 900,
              color: COLORS.white,
            }}
          >
            GATE REASSIGNED: <Span style={{ textDecoration: "line-through" }}>{d.gateDispatch.previousGate}</Span>{" "}
            TO {d.gateDispatch.assignedGate} ({d.gateDispatch.concourse})
          </Heading>
        </Column>
        <Column
          style={{
            flex: 1,
            backgroundColor: COLORS.ink,
            padding: [8, 12],
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 10,
              color: "#CBD5E1",
              letterSpacing: 1,
            }}
          >
            BOARDING OPENS
          </Text>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              fontWeight: 600,
              color: COLORS.white,
            }}
          >
            {d.gateDispatch.boardingOpensLocal}
          </Text>
        </Column>
      </Row>
      <Text
        style={{
          fontFamily: FONTS.body,
          fontSize: 12,
          color: COLORS.white,
        }}
      >
        Reason: {d.gateDispatch.reason}.{" "}
        {d.story.transit.via ? (
          <>
            {d.story.transit.via} takes{" "}
            <Span style={{ fontWeight: 700 }}>{d.story.transit.rideMinutes} min</Span> +{" "}
          </>
        ) : (
          <>Gate {d.gateDispatch.assignedGate} is a </>
        )}
        <Span style={{ fontWeight: 700 }}>
          {d.story.transit.walkMinutes} min walk ({d.story.transit.walkMeters}m)
        </Span>
        {d.story.transit.via ? "." : " from security."}
      </Text>
    </Column>
  );
}

/**
 * Vector great-circle route map (<Svg>) for Page, Document and Canvas.
 * The frame fits the scenario's waypoints, so the same component draws the polar route to Tokyo
 * and the North Atlantic track to New York: graticules every 10°, the scenario's coastline dots,
 * the flat chord between the endpoints, the flown route, and the highest-latitude fix in cobalt.
 */
export function PolarGeodesicSvgMap({
  width = 860,
  height = 250,
  dark = false,
}: {
  width?: number;
  height?: number;
  dark?: boolean;
}) {
  const d = FLIGHT_DOSSIER;
  const bg = dark ? "#0D1117" : "#F8F6EE";
  const gridColor = dark ? "#1E293B" : "#DFDBD0";
  const landDotColor = dark ? "#334155" : "#C6C0B0";
  const directLineColor = dark ? "#475569" : "#94A3B8";
  const arcColor = COLORS.orange;
  const nodeFill = dark ? "#0D1117" : "#FFFFFF";
  const ink = dark ? "#FFFFFF" : COLORS.ink;

  // Fit the frame to the route: a little padding in longitude, more in latitude.
  const lats = d.waypoints.map((w) => w.lat);
  const lons = d.waypoints.map((w) => w.lon);
  const lonSpan = Math.max(...lons) - Math.min(...lons);
  const latSpan = Math.max(...lats) - Math.min(...lats);
  const lonMin = Math.min(...lons) - lonSpan * 0.06;
  const lonMax = Math.max(...lons) + lonSpan * 0.06;
  const latMin = Math.min(...lats) - Math.max(latSpan * 0.15, 3);
  const latMax = Math.max(...lats) + Math.max(latSpan * 0.15, 3);

  // Drawing area inside the 860x250 viewBox
  const X0 = 48, X1 = 812, Y0 = 34, Y1 = 218, BASE = 225;
  const project = (lat: number, lon: number) => ({
    x: Math.round(X0 + ((lon - lonMin) / (lonMax - lonMin)) * (X1 - X0)),
    y: Math.round(Y1 - ((lat - latMin) / (latMax - latMin)) * (Y1 - Y0)),
  });
  const inFrame = (lat: number, lon: number) =>
    lat >= latMin && lat <= latMax && lon >= lonMin && lon <= lonMax;

  const pts = d.computedWaypoints.map((w) => ({ ...w, ...project(w.lat, w.lon) }));
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  const parallels: number[] = [];
  for (let lat = Math.ceil(latMin / 10) * 10; lat <= latMax; lat += 10) parallels.push(lat);
  const meridians: number[] = [];
  const lonStep = lonSpan > 100 ? 20 : 10;
  for (let lon = Math.ceil(lonMin / lonStep) * lonStep; lon <= lonMax; lon += lonStep) meridians.push(lon);
  const ref = d.story.referenceParallel && inFrame(d.story.referenceParallel.lat, lonMin)
    ? d.story.referenceParallel
    : undefined;

  const first = pts[0];
  const last = pts[pts.length - 1];
  const markerIdx = Math.min(2, pts.length - 2);
  const marker = pts[markerIdx];
  // The marker points the way the aircraft flies: east on the Tokyo route, west to New York.
  const dir = pts[markerIdx + 1].x >= marker.x ? 1 : -1;

  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 860 250"
      title={`${d.story.routeName} great-circle route ${d.origin.iata} to ${d.destination.iata}`}
    >
      <Rect x={0} y={0} width={860} height={250} style={{ fill: bg, stroke: ink, strokeWidth: 2 }} />

      {/* Latitude parallels every 10° */}
      {parallels.map((lat) => {
        const y = project(lat, lonMin).y;
        return <Line key={`lat-${lat}`} x1={20} y1={y} x2={840} y2={y} style={{ stroke: gridColor, strokeWidth: 1, opacity: 0.8 }} />;
      })}

      {/* Longitude meridians */}
      {meridians.map((lon) => {
        const x = project(latMin, lon).x;
        return <Line key={`lon-${lon}`} x1={x} y1={16} x2={x} y2={234} style={{ stroke: gridColor, strokeWidth: 1 }} />;
      })}

      {/* The scenario's reference parallel (the Arctic Circle on the polar route) */}
      {ref ? (
        <Line
          x1={20}
          y1={project(ref.lat, lonMin).y}
          x2={840}
          y2={project(ref.lat, lonMin).y}
          style={{ stroke: COLORS.cobalt, strokeWidth: 1.5, opacity: 0.45 }}
        />
      ) : null}

      {/* Coastline reference dots */}
      {d.story.landmass
        .filter(([lat, lon]) => inFrame(lat, lon))
        .map(([lat, lon], idx) => {
          const p = project(lat, lon);
          return <Circle key={`land-${idx}`} cx={p.x} cy={p.y} r={2.5} style={{ fill: landDotColor, opacity: 0.75 }} />;
        })}

      {/* Flat chord between the endpoints (reference line) */}
      <Line x1={first.x} y1={first.y} x2={last.x} y2={last.y} style={{ stroke: directLineColor, strokeWidth: 1.5, opacity: 0.55 }} />

      {/* Area under the flown route */}
      <Path
        d={`${pathD} L ${last.x} ${BASE} L ${first.x} ${BASE} Z`}
        style={{ fill: COLORS.orange, opacity: dark ? 0.14 : 0.1 }}
      />

      {/* Flown route segments */}
      {pts.slice(1).map((p, idx) => {
        const prev = pts[idx];
        return <Line key={`seg-${p.code}`} x1={prev.x} y1={prev.y} x2={p.x} y2={p.y} style={{ stroke: arcColor, strokeWidth: 3.5 }} />;
      })}

      {/* Waypoint nodes and drop-lines; the highest-latitude fix in cobalt */}
      {pts.map((p, idx) => {
        const isEndpoint = idx === 0 || idx === pts.length - 1;
        const isPeak = p.code === d.telemetry.peakLatCode;
        return (
          <React.Fragment key={p.code}>
            <Line
              x1={p.x}
              y1={p.y}
              x2={p.x}
              y2={BASE}
              style={{ stroke: isPeak ? COLORS.cobalt : directLineColor, strokeWidth: 1, opacity: 0.5 }}
            />
            <Circle
              cx={p.x}
              cy={p.y}
              r={isEndpoint ? 7 : 5}
              style={{
                fill: isEndpoint ? COLORS.orange : nodeFill,
                stroke: isPeak ? COLORS.cobalt : arcColor,
                strokeWidth: 2.5,
              }}
            />
          </React.Fragment>
        );
      })}

      {/* Aircraft position marker near the third fix */}
      <Polygon
        points={`${marker.x - 7 * dir},${marker.y - 16} ${marker.x + 9 * dir},${marker.y - 12} ${marker.x - 5 * dir},${marker.y - 6}`}
        style={{ fill: COLORS.cobalt }}
      />
    </Svg>
  );
}

/**
 * The real, scannable IATA BCBP Aztec barcode, drawn with <Svg> <Rect> modules.
 * Each run of dark modules in a row is one <Rect>, and a one-module quiet zone surrounds it.
 */
export function AztecBarcodeSvg({
  size = 126,
  dark = false,
}: {
  size?: number;
  dark?: boolean;
}) {
  const matrix = FLIGHT_DOSSIER.barcodeMatrix;
  const n = matrix.length;
  const quiet = 1;
  const cell = size / (n + quiet * 2);
  const fg = dark ? COLORS.white : COLORS.ink;
  const bg = dark ? COLORS.ink : COLORS.white;

  const rects: React.ReactNode[] = [];
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (!matrix[r][c]) {
        c++;
        continue;
      }
      const start = c;
      while (c < n && matrix[r][c]) c++;
      rects.push(
        <Rect
          key={`${r}-${start}`}
          x={(start + quiet) * cell}
          y={(r + quiet) * cell}
          width={(c - start) * cell}
          height={cell}
          style={{ fill: fg }}
        />
      );
    }
  }

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      title="IATA BCBP boarding pass (Aztec barcode)"
    >
      <Rect x={0} y={0} width={size} height={size} style={{ fill: bg }} />
      {rects}
    </Svg>
  );
}

/**
 * Email-safe (Zero-SVG) Segmented Polar Route Progress Table for Classic Outlook & Gmail.
 */
export function EmailPolarWaypointTable({ waypoints }: { waypoints: ComputedWaypoint[] }) {
  return (
    <Table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        cellPadding: [8, 8],
        border: { width: 2, style: "solid", color: COLORS.ink },
      }}
    >
      <TableRow header style={{ backgroundColor: COLORS.ink, color: COLORS.white }}>
        <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white }}>
          FIX / WAYPOINT
        </TableCell>
        <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white }}>
          SECTOR / FIR
        </TableCell>
        <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white, textAlign: "right" }}>
          FLIGHT LVL
        </TableCell>
        <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white, textAlign: "right" }}>
          GS (WIND)
        </TableCell>
        <TableCell style={{ fontFamily: FONTS.mono, fontSize: 10, color: COLORS.white, textAlign: "right" }}>
          DIST / ETA
        </TableCell>
      </TableRow>
      {waypoints.map((wp, idx) => {
        const isArctic = wp.lat >= 66.5;
        return (
          <TableRow
            key={wp.code}
            style={{
              backgroundColor: idx % 2 === 0 ? COLORS.surface : "#F8F6EE",
            }}
          >
            <TableCell
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: 700,
                border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
              }}
            >
              {wp.code}{" "}
              {isArctic ? (
                <Span style={{ color: COLORS.cobalt, fontSize: 10 }}>[ARCTIC]</Span>
              ) : null}
            </TableCell>
            <TableCell
              style={{
                fontFamily: FONTS.body,
                fontSize: 11,
                color: COLORS.inkSecondary,
                border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
              }}
            >
              {wp.name}
            </TableCell>
            <TableCell
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                textAlign: "right",
                border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
              }}
            >
              FL{wp.flightLevel}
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
              {wp.groundSpeedKt} kt ({signed(wp.windComponentKt)})
            </TableCell>
            <TableCell
              style={{
                fontFamily: FONTS.mono,
                fontSize: 11,
                textAlign: "right",
                border: { bottom: { width: 1, style: "solid", color: COLORS.borderSoft } },
              }}
            >
              {wp.cumulativeKm} km · {wp.crossingTimeUtc}
            </TableCell>
          </TableRow>
        );
      })}
    </Table>
  );
}
