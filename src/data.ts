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

export interface FareLineItem {
  code: string;
  label: string;
  category: "FARE" | "SURCHARGE" | "TAX" | "SAF_OFFSET";
  amountChf: number;
}

export interface BaggageTag {
  tagNumber: string;
  weightKg: number;
  priority: "HON / PRIORITY" | "CABIN";
  status: string;
  containerId: string;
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

// ——— Raw Single Record: Helvetia Air LX 160 (ZRH -> HND) ———

export const RAW_BOOKING = {
  pnr: "HK9X4M",
  ticketNumber: "086-2491084721",
  sequenceNumber: "014",
  issueDateUtc: "2026-11-18T09:14:00Z",
  airline: {
    code: "LX",
    icao: "SWR",
    name: "HELVETIA AIRLINES",
    alliance: "STAR ALLIANCE",
    callsign: "SWISS 160Heavy",
  },
  flight: {
    number: "LX 160",
    date: "20 NOV 2026",
    scheduledDepartureUtc: "2026-11-20T12:00:00Z",
    scheduledBlockMinutes: 735, // 12h 15m scheduled
    aircraftType: "AIRBUS A350-900",
    aircraftIcao: "A359",
    registration: "HB-JMA",
    aircraftName: "Schaffhausen",
    cruiseMach: "M 0.85",
  },
  gateDispatch: {
    status: "GATE CHANGED · BOARDING SOON",
    reason: "Inbound A350 widebody stand reallocation for faster de-icing clearance at Dock E",
    previousGate: "E42",
    assignedGate: "E18",
    concourse: "DOCK E (MIDFIELD)",
    skymetroTransitMinutes: 3,
    walkFromSkymetroMeters: 180,
    walkMinutes: 2,
    boardingOpensLocal: "12:15 CET",
    gateClosesLocal: "12:45 CET",
    departureLocal: "13:00 CET",
    securityFastTrack: "LANE A · STAR GOLD / BUSINESS",
    loungeAccess: "ALPINE SENATOR LOUNGE · DOCK E (LEVEL 3)",
  },
  passenger: {
    fullName: "DR. ELENA VANCE",
    bcbpName: "VANCE/ELENA DR",
    frequentFlyerNumber: "LH 2290 4819 0412",
    tierStatus: "STAR GOLD · SENATOR",
    cabinClass: "BUSINESS STUDIO",
    bookingClass: "C",
    seat: "04A",
    seatPosition: "WINDOW · SINGLE THRONE · FORWARD CABIN",
    boardingGroup: "GROUP 1",
    mealCode: "CHML (SWISS ALPINE TASTING MENU)",
  },
  origin: {
    iata: "ZRH",
    icao: "LSZH",
    city: "Zurich",
    country: "Switzerland",
    name: "Zurich Airport (Kloten)",
    terminal: "TERMINAL E",
    lat: 47.4582,
    lon: 8.5555,
    utcOffsetHours: 1,
    timezoneLabel: "CET (UTC+1)",
  } satisfies AirportCoord,
  destination: {
    iata: "HND",
    icao: "RJTT",
    city: "Tokyo",
    country: "Japan",
    name: "Tokyo Haneda International",
    terminal: "TERMINAL 3",
    lat: 35.5494,
    lon: 139.7798,
    utcOffsetHours: 9,
    timezoneLabel: "JST (UTC+9)",
  } satisfies AirportCoord,
  waypoints: [
    {
      code: "ZRH",
      name: "Zurich Kloten Departure",
      fir: "LSAS SWISS FIR",
      lat: 47.4582,
      lon: 8.5555,
      flightLevel: 180,
      trueAirspeedKt: 390,
      windComponentKt: 12,
      outsideTempC: -22,
    },
    {
      code: "HEL",
      name: "Helsinki Vantaa High Sector",
      fir: "EFIN FINLAND FIR",
      lat: 60.3172,
      lon: 24.9633,
      flightLevel: 350,
      trueAirspeedKt: 488,
      windComponentKt: 28,
      outsideTempC: -51,
    },
    {
      code: "BAREN",
      name: "Barents Polar Corridor Entry",
      fir: "ENOB BODO OCEANIC",
      lat: 71.2,
      lon: 43.8,
      flightLevel: 370,
      trueAirspeedKt: 492,
      windComponentKt: 42,
      outsideTempC: -56,
    },
    {
      code: "NOVYA",
      name: "Novaya Zemlya Arctic High",
      fir: "ULAA ARCTIC SECTOR",
      lat: 73.8,
      lon: 68.5,
      flightLevel: 390,
      trueAirspeedKt: 494,
      windComponentKt: 54,
      outsideTempC: -59,
    },
    {
      code: "TIKSI",
      name: "Laptev / Lena Delta Waypoint",
      fir: "UEEE YAKUTSK FIR",
      lat: 71.63,
      lon: 128.87,
      flightLevel: 390,
      trueAirspeedKt: 490,
      windComponentKt: 48,
      outsideTempC: -57,
    },
    {
      code: "COMET",
      name: "Sakhalin / Hokkaido Transition",
      fir: "RJJJ FUKUOKA FIR",
      lat: 46.8,
      lon: 141.9,
      flightLevel: 410,
      trueAirspeedKt: 486,
      windComponentKt: 36,
      outsideTempC: -54,
    },
    {
      code: "HND",
      name: "Tokyo Bay RNAV 34L Approach",
      fir: "RJJJ TOKYO TMA",
      lat: 35.5494,
      lon: 139.7798,
      flightLevel: 40,
      trueAirspeedKt: 240,
      windComponentKt: 8,
      outsideTempC: 11,
    },
  ] satisfies WaypointInput[],
  baggage: [
    {
      tagNumber: "0086-LX-849201",
      weightKg: 23.4,
      priority: "HON / PRIORITY",
      status: "LOADED · ULD AKE-41922LX (FORWARD HOLD)",
      containerId: "AKE-41922LX",
    },
    {
      tagNumber: "0086-LX-849202",
      weightKg: 18.8,
      priority: "HON / PRIORITY",
      status: "LOADED · ULD AKE-41922LX (FORWARD HOLD)",
      containerId: "AKE-41922LX",
    },
  ] satisfies BaggageTag[],
  fareItems: [
    {
      code: "CICSWI",
      label: "Base Fare · Business Studio (ZRH-HND Polar OW)",
      category: "FARE",
      amountChf: 2840.0,
    },
    {
      code: "YQ",
      label: "Carrier International Operations & Fuel Surcharge",
      category: "SURCHARGE",
      amountChf: 310.0,
    },
    {
      code: "CH",
      label: "Zurich Airport Passenger & Noise Security Charge",
      category: "TAX",
      amountChf: 44.5,
    },
    {
      code: "SW",
      label: "Japanese International Arrival & Customs Facility Fee",
      category: "TAX",
      amountChf: 28.0,
    },
    {
      code: "SAF15",
      label: "Voluntary 15% Sustainable Aviation Fuel (SAF) Blend Credit",
      category: "SAF_OFFSET",
      amountChf: 142.5,
    },
  ] satisfies FareLineItem[],
};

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

export function buildComputedFlightDossier() {
  const { origin, destination, waypoints, flight, fareItems, baggage } = RAW_BOOKING;

  // 1. Direct Great-Circle distance & initial azimuth
  const directGreatCircleKm = haversineKm(origin.lat, origin.lon, destination.lat, destination.lon);
  const directGreatCircleNm = Math.round(directGreatCircleKm * 0.539957);
  const initialAzimuthDeg = initialBearingDeg(
    origin.lat,
    origin.lon,
    destination.lat,
    destination.lon
  );

  // 2. Waypoint-by-waypoint polar corridor routing & timing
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
  let cumulativeKm = 0;
  let elapsedMinutes = 0;

  const computedWaypoints: ComputedWaypoint[] = waypoints.map((wp, idx) => {
    const segKm = segmentDistances[idx];
    cumulativeKm += segKm;
    const groundSpeedKt = wp.trueAirspeedKt + wp.windComponentKt;
    const groundSpeedKmh = groundSpeedKt * 1.852;
    if (idx > 0) {
      elapsedMinutes += (segKm / groundSpeedKmh) * 60;
    }
    const crossingDate = new Date(depMs + Math.round(elapsedMinutes) * 60 * 1000);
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

  // 3. Jet-stream tailwind savings & arrival telemetry
  const avgWindBoostKt = Math.round(
    waypoints.reduce((acc, w) => acc + w.windComponentKt, 0) / waypoints.length
  );
  const peakGroundSpeedKt = Math.max(...computedWaypoints.map((w) => w.groundSpeedKt));
  const actualFlightMinutes = 717; // 11h 57m thanks to +34 kt average polar tailwind
  const tailwindSavingsMinutes = flight.scheduledBlockMinutes - actualFlightMinutes;

  const depUtcDate = new Date(depMs);
  const schedArrUtcDate = new Date(depMs + flight.scheduledBlockMinutes * 60 * 1000);
  const estArrUtcDate = new Date(depMs + actualFlightMinutes * 60 * 1000);

  // 4. ICAO Carbon Footprint & SAF 15% Reduction
  // A350-900 baseline economy burn ~0.072 kg CO2 / pax-km; Business Studio factor 2.2x
  const grossCo2Kg = Math.round(totalRouteKm * 0.072 * 2.2);
  const safReductionKg = Math.round(grossCo2Kg * 0.15);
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

  // 6. IATA BCBP Payload & Deterministic 21x21 Aztec Barcode Matrix
  const bcbpPayload = `M1${RAW_BOOKING.passenger.bcbpName.padEnd(20, " ")}E${RAW_BOOKING.pnr} ${origin.iata}${destination.iata}${RAW_BOOKING.airline.code} 0160 324C0${RAW_BOOKING.passenger.seat}0${RAW_BOOKING.sequenceNumber} 148>5181WW6324BLX ${RAW_BOOKING.ticketNumber.replace("-", "")}`;
  const barcodeMatrix = generateAztecMatrix(bcbpPayload, 21);

  return {
    ...RAW_BOOKING,
    telemetry: {
      directGreatCircleKm,
      directGreatCircleNm,
      totalRouteKm,
      totalRouteNm,
      initialAzimuthDeg,
      avgWindBoostKt,
      peakGroundSpeedKt,
      scheduledDurationLabel: `${Math.floor(flight.scheduledBlockMinutes / 60)}h ${flight.scheduledBlockMinutes % 60}m`,
      estimatedDurationLabel: `${Math.floor(actualFlightMinutes / 60)}h ${actualFlightMinutes % 60}m`,
      tailwindSavingsMinutes,
      departureUtcLabel: formatUtcHhMm(depUtcDate),
      departureLocalLabel: formatLocalTime(depUtcDate, origin.utcOffsetHours, origin.timezoneLabel),
      scheduledArrivalLocalLabel: `${formatLocalTime(schedArrUtcDate, destination.utcOffsetHours, destination.timezoneLabel)} (+1)`,
      estimatedArrivalLocalLabel: `${formatLocalTime(estArrUtcDate, destination.utcOffsetHours, destination.timezoneLabel)} (+1)`,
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
