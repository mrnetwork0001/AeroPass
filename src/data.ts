/**
 * AeroPass — Single Source of Truth & Geodesic Aviation Telemetry Engine
 *
 * One raw booking + flight operations record (a scenario in src/scenarios/) drives all four
 * Hyper Elements roots (Email, Page, Document PDF, Canvas PNG/SVG) and the brand template.
 * Scenario 1 is XH 160 Zurich -> Tokyo Haneda over the Arctic; scenario 2 is XH 22 Zurich ->
 * New York JFK across the North Atlantic, into a headwind.
 *
 * Nothing derived is hardcoded: great-circle distance (km / NM), forward azimuth bearing,
 * polar waypoint crossing times, jet-stream tailwind savings, ICAO carbon emissions,
 * IATA fare/tax totals, the IATA BCBP boarding-pass string and its scannable Aztec barcode
 * are all computed here.
 *
 * Helvetia Airlines is fictional. Its codes, aircraft, people, tickets and bookings are
 * invented for this demo and do not refer to any real airline or passenger.
 */

import bwipjs from "bwip-js/node";

export * from "./scenarios/types";
import type { Scenario, WaypointInput } from "./scenarios/types";
import { SCENARIOS, DEFAULT_SCENARIO_ID, type ScenarioId } from "./scenarios";

export interface ComputedWaypoint extends WaypointInput {
  segmentKm: number;
  cumulativeKm: number;
  remainingKm: number;
  progressPct: number;
  groundSpeedKt: number;
  crossingTimeUtc: string;
}

// ——— Spherical Geodesic Math (Haversine + Forward Azimuth) ———

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371.0088;

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = (lat2 - lat1) * DEG_TO_RAD;
  const dLon = (lon2 - lon1) * DEG_TO_RAD;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG_TO_RAD) * Math.cos(lat2 * DEG_TO_RAD) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

export function initialBearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const phi1 = lat1 * DEG_TO_RAD;
  const phi2 = lat2 * DEG_TO_RAD;
  const dLambda = (lon2 - lon1) * DEG_TO_RAD;
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  const theta = Math.atan2(y, x) * RAD_TO_DEG;
  return Number(((theta + 360) % 360).toFixed(1));
}

// ——— Deterministic Computation Layer ———

function formatUtcHhMm(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} UTC`;
}

function formatLocalTime(utcDate: Date, offsetHours: number, label: string): string {
  const localMs = utcDate.getTime() + offsetHours * 3600 * 1000;
  const d = new Date(localMs);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} ${label.split(" ")[0]}`;
}

/** "37.8" -> "NE": the 16-point compass direction of a bearing. */
function compassPoint(deg: number): string {
  const points = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return points[Math.round(deg / 22.5) % 16];
}

/** 47.4582, 8.5555 -> "47.46°N, 8.56°E"; 40.64, -73.78 -> "40.64°N, 73.78°W". */
export function formatLatLon(lat: number, lon: number): string {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? "E" : "W"}`;
}

/** +12 -> "+12", -62 -> "−62" (a real minus sign). */
export function signed(n: number): string {
  return n >= 0 ? `+${n}` : `−${Math.abs(n)}`;
}

/** Calendar days between two instants as seen in two time zones: " (+1)", " (-1)" or "". */
function dayOffsetLabel(from: Date, fromOffsetH: number, to: Date, toOffsetH: number): string {
  const day = (d: Date, off: number) => Math.floor((d.getTime() + off * 3_600_000) / 86_400_000);
  const diff = day(to, toOffsetH) - day(from, fromOffsetH);
  return diff === 0 ? "" : ` (${diff > 0 ? "+" : ""}${diff})`;
}

export function buildComputedFlightDossier(raw: Scenario) {
  const { origin, destination, waypoints, flight, fareItems, baggage } = raw;

  // 1. Direct Great-Circle distance & initial azimuth
  const directGreatCircleKm = haversineKm(origin.lat, origin.lon, destination.lat, destination.lon);
  const directGreatCircleNm = Math.round(directGreatCircleKm * 0.539957);
  const initialAzimuthDeg = initialBearingDeg(
    origin.lat,
    origin.lon,
    destination.lat,
    destination.lon
  );

  // 2. Waypoint-by-waypoint routing & timing
  const segmentDistances: number[] = [0];
  let totalRouteKm = 0;
  for (let i = 1; i < waypoints.length; i++) {
    const prev = waypoints[i - 1];
    const curr = waypoints[i];
    const segKm = haversineKm(prev.lat, prev.lon, curr.lat, curr.lon);
    segmentDistances.push(segKm);
    totalRouteKm += segKm;
  }

  const totalRouteNm = Math.round(totalRouteKm * 0.539957);
  const depMs = Date.parse(flight.scheduledDepartureUtc);
  // Wheels-up happens after taxi-out; every fix is crossed relative to wheels-up.
  const wheelsUpMs = depMs + flight.taxiOutMinutes * 60 * 1000;
  let cumulativeKm = 0;
  let elapsedMinutes = 0;
  let stillAirMinutes = 0;

  const computedWaypoints: ComputedWaypoint[] = waypoints.map((wp, idx) => {
    const segKm = segmentDistances[idx];
    cumulativeKm += segKm;
    const groundSpeedKt = wp.trueAirspeedKt + wp.windComponentKt;
    const groundSpeedKmh = groundSpeedKt * 1.852;
    if (idx > 0) {
      elapsedMinutes += (segKm / groundSpeedKmh) * 60;
      stillAirMinutes += (segKm / (wp.trueAirspeedKt * 1.852)) * 60;
    }
    const crossingDate = new Date(wheelsUpMs + Math.round(elapsedMinutes) * 60 * 1000);
    return {
      ...wp,
      segmentKm: segKm,
      cumulativeKm,
      remainingKm: Math.max(0, totalRouteKm - cumulativeKm),
      progressPct: Math.round((cumulativeKm / totalRouteKm) * 100),
      groundSpeedKt,
      crossingTimeUtc: formatUtcHhMm(crossingDate),
    };
  });

  // 3. Jet-stream wind effect & arrival telemetry
  const avgWindBoostKt = Math.round(
    waypoints.reduce((acc, w) => acc + w.windComponentKt, 0) / waypoints.length
  );
  const peakGroundSpeedKt = Math.max(...computedWaypoints.map((w) => w.groundSpeedKt));
  const peakGsWaypoint = computedWaypoints.find((w) => w.groundSpeedKt === peakGroundSpeedKt)!;
  const cruiseFlightLevel = Math.max(...waypoints.map((w) => w.flightLevel));
  const peakLat = waypoints.reduce((a, w) => (w.lat > a.lat ? w : a), waypoints[0]);
  // Estimated gate-to-gate block time = taxi-out + integrated airborne time + taxi-in.
  const airborneMinutes = Math.round(elapsedMinutes);
  const actualFlightMinutes = flight.taxiOutMinutes + airborneMinutes + flight.taxiInMinutes;
  // What the wind did: the same route flown at true airspeed in still air, minus the real time.
  // Positive = a tailwind saved time; negative = a headwind cost time.
  const tailwindSavingsMinutes = Math.round(stillAirMinutes) - airborneMinutes;
  const isTailwind = tailwindSavingsMinutes >= 0;
  const windWord = isTailwind ? "TAILWIND" : "HEADWIND";
  // "-50m" when the wind saved 50 minutes, "+38m" when it cost 38.
  const windDeltaLabel = `${isTailwind ? "-" : "+"}${Math.abs(tailwindSavingsMinutes)}m`;
  const vsScheduleMinutes = actualFlightMinutes - flight.scheduledBlockMinutes; // negative = early

  const depUtcDate = new Date(depMs);
  const schedArrUtcDate = new Date(depMs + flight.scheduledBlockMinutes * 60 * 1000);
  const estArrUtcDate = new Date(depMs + actualFlightMinutes * 60 * 1000);

  // 4. Carbon footprint & SAF reduction (illustrative factors, not an ICAO calculator result)
  // Baseline economy burn ~0.072 kg CO2 / seat-km, times the cabin's factor (Business Studio 2.2x)
  const grossCo2Kg = Math.round(totalRouteKm * 0.072 * raw.story.cabinCo2Factor);
  // A 15% SAF blend; each tonne of SAF cuts lifecycle CO2 by ~80% vs fossil Jet A-1.
  const SAF_BLEND = 0.15;
  const SAF_LIFECYCLE_REDUCTION = 0.8;
  const safReductionKg = Math.round(grossCo2Kg * SAF_BLEND * SAF_LIFECYCLE_REDUCTION);
  const netCo2Kg = grossCo2Kg - safReductionKg;

  // 5. Financial & Baggage Totals
  const totalChf = Number(
    fareItems.reduce((sum, item) => sum + item.amountChf, 0).toFixed(2)
  );
  const baseFareChf = fareItems
    .filter((i) => i.category === "FARE" || i.category === "SURCHARGE")
    .reduce((s, i) => s + i.amountChf, 0);
  const taxesChf = fareItems
    .filter((i) => i.category === "TAX")
    .reduce((s, i) => s + i.amountChf, 0);
  const safChf = fareItems
    .filter((i) => i.category === "SAF_OFFSET")
    .reduce((s, i) => s + i.amountChf, 0);

  const totalBaggageKg = Number(
    baggage.reduce((sum, b) => sum + b.weightKg, 0).toFixed(1)
  );

  // 6. IATA BCBP (Resolution 792, version 6) payload & its real Aztec barcode
  const bcbpPayload = buildBcbp(raw, depUtcDate);
  const barcodeMatrix = encodeAztec(bcbpPayload);

  const arrivalDayOffset = dayOffsetLabel(depUtcDate, origin.utcOffsetHours, estArrUtcDate, destination.utcOffsetHours);
  const schedArrivalDayOffset = dayOffsetLabel(depUtcDate, origin.utcOffsetHours, schedArrUtcDate, destination.utcOffsetHours);
  const [lastName, firstName] = raw.passenger.bcbpName.split("/");

  return {
    ...raw,
    passengerShortName: `${(firstName ?? "").trim().charAt(0)}. ${lastName}`.toUpperCase(),
    telemetry: {
      directGreatCircleKm,
      directGreatCircleNm,
      totalRouteKm,
      totalRouteNm,
      initialAzimuthDeg,
      initialCompass: compassPoint(initialAzimuthDeg),
      avgWindBoostKt,
      avgWindLabel: `${signed(avgWindBoostKt)} kt`,
      windWord,
      windDeltaLabel,
      peakGroundSpeedKt,
      peakGsFlightLevel: peakGsWaypoint.flightLevel,
      cruiseFlightLevel,
      peakLatDeg: peakLat.lat,
      peakLatCode: peakLat.code,
      safBlendPct: Math.round(SAF_BLEND * 100),
      safLifecycleReductionPct: Math.round(SAF_LIFECYCLE_REDUCTION * 100),
      scheduledDurationLabel: `${Math.floor(flight.scheduledBlockMinutes / 60)}h ${flight.scheduledBlockMinutes % 60}m`,
      estimatedDurationLabel: `${Math.floor(actualFlightMinutes / 60)}h ${actualFlightMinutes % 60}m`,
      tailwindSavingsMinutes,
      vsScheduleMinutes,
      airborneMinutes,
      departureUtcLabel: formatUtcHhMm(depUtcDate),
      departureLocalLabel: formatLocalTime(depUtcDate, origin.utcOffsetHours, origin.timezoneLabel),
      scheduledArrivalLocalLabel: `${formatLocalTime(schedArrUtcDate, destination.utcOffsetHours, destination.timezoneLabel)}${schedArrivalDayOffset}`,
      estimatedArrivalLocalLabel: `${formatLocalTime(estArrUtcDate, destination.utcOffsetHours, destination.timezoneLabel)}${arrivalDayOffset}`,
      estimatedArrivalUtcLabel: formatUtcHhMm(estArrUtcDate),
      grossCo2Kg,
      safReductionKg,
      netCo2Kg,
    },
    computedWaypoints,
    financials: {
      totalChf,
      baseFareChf,
      taxesChf,
      safChf,
      currency: "CHF",
    },
    baggageSummary: {
      count: baggage.length,
      totalBaggageKg,
      allowanceKg: 64.0, // 2 x 32kg Star Gold Business allowance
    },
    bcbpPayload,
    barcodeMatrix,
  };
}

/**
 * Generates a deterministic 21x21 Aztec-style 2D matrix with a central bullseye finder pattern
 * from the IATA Bar Coded Boarding Pass (BCBP) payload string.
 */
function generateAztecMatrix(payload: string, size = 21): boolean[][] {
  const c = Math.floor(size / 2);
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  // FNV-1a seeded stream from payload characters
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  for (let r = 0; r < size; r++) {
    for (let col = 0; col < size; col++) {
      const chebyshev = Math.max(Math.abs(r - c), Math.abs(col - c));
      // Aztec central bullseye finder rings (radius 0..4)
      if (chebyshev <= 4) {
        grid[r][col] = chebyshev % 2 === 0;
        continue;
      }
      // Corner orientation markers at distance 5
      if (chebyshev === 5 && (r === c - 5 || r === c + 5) && (col === c - 5 || col === c + 5)) {
        grid[r][col] = r === c - 5 || col === c - 5;
        continue;
      }
      // Data bit derived from payload + coordinates
      const charCode = payload.charCodeAt((r * size + col) % payload.length);
      const mix = ((hash ^ (r * 131 + col * 97 + charCode * 37)) >>> 0) % 11;
      grid[r][col] = mix < 6;
    }
  }
  return grid;
}

export const FLIGHT_DOSSIER = buildComputedFlightDossier();
export type FlightDossier = typeof FLIGHT_DOSSIER;
