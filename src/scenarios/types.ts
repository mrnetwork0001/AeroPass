/**
 * The shape of one AeroPass scenario: a single raw booking + flight operations record.
 * src/data.ts computes everything derived from it; every output reads only that computed dossier.
 */

export interface AirportCoord {
  iata: string;
  icao: string;
  city: string;
  country: string;
  name: string;
  /** How the airport is named on a boarding pass ("Tokyo Haneda", "New York JFK"). */
  displayName: string;
  terminal: string;
  lat: number;
  lon: number;
  utcOffsetHours: number;
  timezoneLabel: string;
}

export interface WaypointInput {
  code: string;
  name: string;
  fir: string;
  lat: number;
  lon: number;
  flightLevel: number;
  trueAirspeedKt: number;
  windComponentKt: number; // positive = tailwind, negative = headwind
  outsideTempC: number;
  /** A short flag shown beside the fix in flight logs ("ARCTIC", "OCEANIC"). */
  tag?: string;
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
  priority: string;
  status: string;
  containerId: string;
}

/** The fictional airline both scenarios fly. */
export const HELVETIA_AIRLINES = {
  code: "XH",
  icao: "HLV",
  numericCode: "478",
  name: "HELVETIA AIRLINES",
  alliance: "SUMMIT ALLIANCE",
};

export interface Scenario {
  pnr: string;
  ticketNumber: string;
  sequenceNumber: string;
  issueDateUtc: string;
  airline: typeof HELVETIA_AIRLINES & { callsign: string };
  flight: {
    number: string;
    date: string;
    scheduledDepartureUtc: string;
    scheduledBlockMinutes: number;
    taxiOutMinutes: number;
    taxiInMinutes: number;
    aircraftType: string;
    aircraftIcao: string;
    registration: string;
    aircraftName: string;
    cruiseMach: string;
  };
  gateDispatch: {
    status: string;
    reason: string;
    previousGate: string;
    assignedGate: string;
    concourse: string;
    boardingOpensLocal: string;
    gateClosesLocal: string;
    departureLocal: string;
    securityFastTrack: string;
    loungeAccess: string;
  };
  passenger: {
    fullName: string;
    bcbpName: string;
    frequentFlyerNumber: string;
    tierStatus: string;
    cabinClass: string;
    bookingClass: string;
    seat: string;
    seatPosition: string;
    seatLabel: string;
    boardingGroup: string;
    mealCode: string;
  };
  origin: AirportCoord;
  destination: AirportCoord;
  waypoints: WaypointInput[];
  baggage: BaggageTag[];
  baggageAllowanceKg: number;
  fareItems: FareLineItem[];
  /** The words and map context that differ between routes. */
  story: {
    title: string;
    routeName: string; // "POLAR CORRIDOR"
    routeShort: string; // "POLAR"
    routeVia: string; // legend: "via ..."
    /** A latitude drawn as a cobalt reference line on the map, if it means something on this route. */
    referenceParallel?: { lat: number; label: string };
    /** How to reach the new gate: a train ride first (`via`, `rideMinutes`), or walking only. */
    transit: { via?: string; rideMinutes?: number; walkMinutes: number; walkMeters: number };
    loungeWalk: { minutes: number; meters: number };
    terminalMap: { label: string; slug: string };
    arrivalNote: { title: string; beforeContainer: string; afterContainer: string };
    payment: string;
    endorsement: string;
    /** Illustrative multiplier on the economy seat-km CO2 factor for this cabin. */
    cabinCo2Factor: number;
    cabinCo2Label: string;
    /** Coastline reference dots for the route map (lat, lon). Dots outside the route's frame are skipped. */
    landmass: Array<[number, number]>;
  };
}
