import { computeForwardDetour, evaluateCorridorMatch, haversineKm } from "./geo";
import type {
  AreaOption,
  Coordinates,
  FilterState,
  NormalizedTrip,
  RideRoute,
  ScoredTrip,
  TimeWindow,
} from "./types";

export const DEFAULT_FILTER_STATE: FilterState = {
  maxPickupKm: null,
  maxDropoffKm: null,
  useCorridorMatch: true,
  verifiedOnly: false,
  instantBookingOnly: false,
  acOnly: false,
  max2BackOnly: false,
  maxPrice: null,
  timeWindow: "ALL",
  departureTimeMin: null,
  departureTimeMax: null,
  sortBy: "COMBINED",
  serverFacets: {
    power: false,
    electric_vehicle: false,
    smokers: false,
    pets: false,
  },
  selectedDepartureAreas: [],
  selectedArrivalAreas: [],
  departureAddressQuery: "",
  arrivalAddressQuery: "",
};

function exceedsRadius(distanceKm: number, limitKm: number | null): boolean {
  return limitKm !== null && distanceKm > limitKm;
}

function matchesSelectedArea(location: string, selected: string[]): boolean {
  if (selected.length === 0) return true;
  const norm = location.trim().toLowerCase();
  return selected.some((s) => s.trim().toLowerCase() === norm);
}

function matchesAddressText(
  query: string,
  primaryLocation: string,
  secondaryLocation: string | undefined,
  loadedAddress: string | null
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [primaryLocation, secondaryLocation, loadedAddress]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

/**
 * Extracts pickup and dropoff street addresses from a loaded BlaBlaCar /ride-route payload,
 * matching pins to trip departure/arrival coordinates cleanly even on stopover routes.
 */
export function extractRouteEndpointAddresses(
  route: RideRoute | undefined,
  trip: NormalizedTrip
): { pickupAddress: string | null; dropoffAddress: string | null } {
  if (!route || route.pins.length === 0) {
    return { pickupAddress: null, dropoffAddress: null };
  }

  let bestPickupPin = route.pins[0];
  let bestPickupDist = Number.POSITIVE_INFINITY;
  for (const pin of route.pins) {
    const d = haversineKm(trip.departure.coordinates, pin.coordinates);
    if (d < bestPickupDist) {
      bestPickupDist = d;
      bestPickupPin = pin;
    }
  }

  let bestDropoffPin = route.pins[route.pins.length - 1];
  let bestDropoffDist = Number.POSITIVE_INFINITY;
  for (const pin of route.pins) {
    if (route.pins.length > 1 && pin === bestPickupPin) continue;
    const d = haversineKm(trip.arrival.coordinates, pin.coordinates);
    if (d < bestDropoffDist) {
      bestDropoffDist = d;
      bestDropoffPin = pin;
    }
  }

  const formatPin = (p: (typeof route.pins)[number] | undefined): string | null => {
    if (!p) return null;
    const addr = p.address.trim();
    return addr || p.city.trim() || null;
  };

  return {
    pickupAddress: formatPin(bestPickupPin),
    dropoffAddress: formatPin(bestDropoffPin),
  };
}

/**
 * Collects unique source and destination areas from loaded trips, ordered by ride frequency.
 */
export function collectAreaOptions(trips: NormalizedTrip[]): {
  departureAreas: AreaOption[];
  arrivalAreas: AreaOption[];
} {
  const depCounts = new Map<string, number>();
  const arrCounts = new Map<string, number>();

  for (const t of trips) {
    const dep = t.departure.location.trim();
    if (dep) depCounts.set(dep, (depCounts.get(dep) ?? 0) + 1);
    const arr = t.arrival.location.trim();
    if (arr) arrCounts.set(arr, (arrCounts.get(arr) ?? 0) + 1);
  }

  const toSortedList = (m: Map<string, number>): AreaOption[] =>
    Array.from(m.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return {
    departureAreas: toSortedList(depCounts),
    arrivalAreas: toSortedList(arrCounts),
  };
}

function matchesMetadataFilters(trip: NormalizedTrip, filters: FilterState): boolean {
  if (!matchesSelectedArea(trip.departure.location, filters.selectedDepartureAreas)) return false;
  if (!matchesSelectedArea(trip.arrival.location, filters.selectedArrivalAreas)) return false;
  if (filters.verifiedOnly && !trip.hasVerifiedDriver) return false;
  if (filters.instantBookingOnly && !trip.hasInstantBooking) return false;
  if (filters.acOnly && !trip.hasAirConditioning) return false;
  if (filters.max2BackOnly && !trip.hasMax2InBack) return false;
  if (filters.maxPrice !== null && trip.priceAmount !== null && trip.priceAmount > filters.maxPrice) {
    return false;
  }
  if (filters.departureTimeMin !== null || filters.departureTimeMax !== null) {
    if (!matchesCustomTimeRange(trip.departure.time, filters.departureTimeMin, filters.departureTimeMax)) {
      return false;
    }
  } else if (!matchesTimeWindow(trip.departure.time, filters.timeWindow)) {
    return false;
  }
  return true;
}

export function parseMinutesOfDay(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm.trim());
  if (!m) return null;
  const h = parseInt(m[1]!, 10);
  const mins = parseInt(m[2]!, 10);
  if (h < 0 || h > 23 || mins < 0 || mins > 59) return null;
  return h * 60 + mins;
}

export function formatMinutesOfDay(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(1439, Math.round(totalMinutes)));
  const hh = String(Math.floor(clamped / 60)).padStart(2, "0");
  const mm = String(clamped % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

function matchesCustomTimeRange(
  hhmm: string,
  minMins: number | null,
  maxMins: number | null
): boolean {
  const mins = parseMinutesOfDay(hhmm);
  if (mins === null) return true;
  if (minMins !== null && maxMins !== null && minMins > maxMins) {
    // Overnight wraparound window (e.g., 22:00 – 04:00)
    return mins >= minMins || mins <= maxMins;
  }
  if (minMins !== null && mins < minMins) return false;
  if (maxMins !== null && mins > maxMins) return false;
  return true;
}

function matchesTimeWindow(hhmm: string, window: TimeWindow): boolean {
  if (window === "ALL") return true;
  const mins = parseMinutesOfDay(hhmm);
  if (mins === null) return true;
  switch (window) {
    case "BEFORE_06":
      return mins < 360;
    case "06_12":
      return mins >= 360 && mins <= 720;
    case "12_18":
      return mins > 720 && mins <= 1080;
    case "AFTER_18":
      return mins > 1080;
  }
}

/**
 * Scores every normalized trip against target origin and destination coordinates,
 * incorporating optional cached driving route polylines for corridor pass-through matching.
 */
export function scoreTrips(
  trips: NormalizedTrip[],
  origin: Coordinates,
  destination: Coordinates,
  routesById: ReadonlyMap<string, RideRoute>,
  useCorridorMatch: boolean
): ScoredTrip[] {
  return trips.map((trip) => {
    const pickupDistanceKm = haversineKm(origin, trip.departure.coordinates);
    const dropoffDistanceKm = haversineKm(destination, trip.arrival.coordinates);

    let corridorPickupKm: number | null = null;
    let corridorDropoffKm: number | null = null;
    let corridorForward: boolean | null = null;

    const route = routesById.get(trip.id);
    if (route && route.decodedPath.length > 0) {
      const corridor = evaluateCorridorMatch(origin, destination, route.decodedPath);
      corridorPickupKm = corridor.pickupKm;
      corridorDropoffKm = corridor.dropoffKm;
      corridorForward = corridor.forward;
    }

    const canUseCorridor =
      useCorridorMatch &&
      corridorPickupKm !== null &&
      corridorDropoffKm !== null &&
      corridorForward === true;

    const effectivePickupKm = canUseCorridor
      ? Math.min(pickupDistanceKm, corridorPickupKm!)
      : pickupDistanceKm;
    const effectiveDropoffKm = canUseCorridor
      ? Math.min(dropoffDistanceKm, corridorDropoffKm!)
      : dropoffDistanceKm;
    const { pickupAddress, dropoffAddress } = extractRouteEndpointAddresses(route, trip);

    return {
      ...trip,
      pickupDistanceKm,
      dropoffDistanceKm,
      corridorPickupKm,
      corridorDropoffKm,
      corridorForward,
      effectivePickupKm,
      effectiveDropoffKm,
      combinedScoreKm: effectivePickupKm + effectiveDropoffKm,
      maxEndpointKm: Math.max(effectivePickupKm, effectiveDropoffKm),
      pickupAddress,
      dropoffAddress,
    };
  });
}

/**
 * Filters scored trips by dual pickup/dropoff radii and optional metadata constraints,
 * then sorts deterministically according to the selected SortMode.
 */
export function filterAndSortTrips(scored: ScoredTrip[], filters: FilterState): ScoredTrip[] {
  const filtered = scored.filter((t) => {
    if (exceedsRadius(t.effectivePickupKm, filters.maxPickupKm)) return false;
    if (exceedsRadius(t.effectiveDropoffKm, filters.maxDropoffKm)) return false;
    if (!matchesMetadataFilters(t, filters)) return false;
    if (
      !matchesAddressText(
        filters.departureAddressQuery,
        t.departure.location,
        t.departure.secondaryLocation,
        t.pickupAddress
      )
    ) {
      return false;
    }
    if (
      !matchesAddressText(
        filters.arrivalAddressQuery,
        t.arrival.location,
        t.arrival.secondaryLocation,
        t.dropoffAddress
      )
    ) {
      return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    switch (filters.sortBy) {
      case "COMBINED":
        return a.combinedScoreKm - b.combinedScoreKm;
      case "PICKUP_DIST":
        return a.effectivePickupKm - b.effectivePickupKm || a.effectiveDropoffKm - b.effectiveDropoffKm;
      case "DROPOFF_DIST":
        return a.effectiveDropoffKm - b.effectiveDropoffKm || a.effectivePickupKm - b.effectivePickupKm;
      case "MAX_ENDPOINT":
        return a.maxEndpointKm - b.maxEndpointKm || a.combinedScoreKm - b.combinedScoreKm;
      case "DEPARTURE_TIME": {
        const am = parseMinutesOfDay(a.departure.time) ?? 9999;
        const bm = parseMinutesOfDay(b.departure.time) ?? 9999;
        return am - bm || a.combinedScoreKm - b.combinedScoreKm;
      }
      case "PRICE": {
        const ap = a.priceAmount ?? Number.MAX_SAFE_INTEGER;
        const bp = b.priceAmount ?? Number.MAX_SAFE_INTEGER;
        return ap - bp || a.combinedScoreKm - b.combinedScoreKm;
      }
    }
  });
}

/**
 * Deduplicates trips by ride ID while preferring richer/newer entries (e.g. map > v9 > ssr).
 */
export function mergeTrips(existing: NormalizedTrip[], incoming: NormalizedTrip[]): NormalizedTrip[] {
  const priority: Record<NormalizedTrip["fromSource"], number> = {
    ssr: 1,
    search_v9: 2,
    map: 3,
  };
  const byId = new Map<string, NormalizedTrip>();
  for (const t of existing) {
    byId.set(t.id, t);
  }
  for (const t of incoming) {
    const prev = byId.get(t.id);
    if (!prev || priority[t.fromSource] >= priority[prev.fromSource]) {
      byId.set(t.id, t);
    }
  }
  return Array.from(byId.values());
}

export interface CorridorCandidateOptions {
  /** Margin (km) added to selected pickup/dropoff radii to catch nearby dogleg approaches. */
  outerMarginKm?: number;
  /** Maximum straight-line detour (km) allowed for upstream/downstream forward corridor rides. */
  maxDetourKm?: number;
  /** When true, skips non-distance filters (price, time, areas, amenities, address text). */
  ignoreMetadataFilters?: boolean;
}

/**
 * Stage-1 Hybrid Candidate Selection (`0` extra network calls):
 * Selects un-matched, unfetched rides passing EITHER:
 *   1. Local Outer Radius (`<= radius + outerMarginKm`), catching nearby dogleg starts/ends.
 *   2. Forward-Detour Corridor (`totalDetourKm <= maxDetourKm` in forward vector order),
 *      catching distant upstream highway starts (e.g., Goregaon -> Juinagar -> Kharadi).
 * Ranked by combined near-miss gap + forward detour so the highest-probability rides
 * are scanned first against BlaBlaCar's `/ride-route`.
 */
export function getCorridorCandidates(
  scored: ScoredTrip[],
  filters: FilterState,
  fetchedRouteIds: ReadonlySet<string>,
  origin?: Coordinates,
  destination?: Coordinates,
  options: CorridorCandidateOptions = {}
): ScoredTrip[] {
  const outerMarginKm = options.outerMarginKm ?? 8;
  const maxDetourKm = options.maxDetourKm ?? 15;
  const ignoreMeta = options.ignoreMetadataFilters === true;

  const ranked: Array<{ trip: ScoredTrip; rankScore: number }> = [];

  for (const t of scored) {
    if (fetchedRouteIds.has(t.id)) continue;

    const alreadyMatchesStrict =
      !exceedsRadius(t.effectivePickupKm, filters.maxPickupKm) &&
      !exceedsRadius(t.effectiveDropoffKm, filters.maxDropoffKm);
    if (alreadyMatchesStrict) continue;

    if (!ignoreMeta) {
      if (!matchesMetadataFilters(t, filters)) continue;
      if (
        !matchesAddressText(
          filters.departureAddressQuery,
          t.departure.location,
          t.departure.secondaryLocation,
          t.pickupAddress
        )
      ) {
        continue;
      }
      if (
        !matchesAddressText(
          filters.arrivalAddressQuery,
          t.arrival.location,
          t.arrival.secondaryLocation,
          t.dropoffAddress
        )
      ) {
        continue;
      }
    }

    const inOuterPickup =
      filters.maxPickupKm === null || t.pickupDistanceKm <= filters.maxPickupKm + outerMarginKm;
    const inOuterDropoff =
      filters.maxDropoffKm === null || t.dropoffDistanceKm <= filters.maxDropoffKm + outerMarginKm;
    const inOuterMargin = inOuterPickup && inOuterDropoff;

    let totalDetourKm = Number.POSITIVE_INFINITY;
    let isForwardValid = false;
    if (origin && destination) {
      const detour = computeForwardDetour(
        origin,
        destination,
        t.departure.coordinates,
        t.arrival.coordinates
      );
      totalDetourKm = detour.totalDetourKm;
      const driverSpanKm = Math.max(
        1,
        haversineKm(t.departure.coordinates, t.arrival.coordinates)
      );
      // Physical distance overshoot tolerance (<= 2 km) prevents -0.05 * 120 km = 6 km
      // downstream starts (e.g. Panvel when searching Juinagar) from wasting scan slots.
      const pickupBehindTol = Math.min(2, filters.maxPickupKm ?? 2) / driverSpanKm;
      const dropoffPastTol = Math.min(2, filters.maxDropoffKm ?? 2) / driverSpanKm;
      const validPickupOrder =
        filters.maxPickupKm === null ||
        t.pickupDistanceKm <= filters.maxPickupKm ||
        detour.tPickup >= -pickupBehindTol;
      const validDropoffOrder =
        filters.maxDropoffKm === null ||
        t.dropoffDistanceKm <= filters.maxDropoffKm ||
        detour.tDropoff <= 1 + dropoffPastTol;
      isForwardValid = detour.isForwardOrder && validPickupOrder && validDropoffOrder;
    }

    const inForwardCorridor = isForwardValid && totalDetourKm <= maxDetourKm;
    if (!inOuterMargin && !inForwardCorridor) continue;

    const pickupGap =
      filters.maxPickupKm === null ? 0 : Math.max(0, t.pickupDistanceKm - filters.maxPickupKm);
    const dropoffGap =
      filters.maxDropoffKm === null ? 0 : Math.max(0, t.dropoffDistanceKm - filters.maxDropoffKm);
    const endpointGapKm = pickupGap + dropoffGap;

    // Prioritize high-probability low-detour pass-throughs (e.g. Mumbai->Pune expressway),
    // then moderate forward detours & tight near-misses, then curved outer-margin approaches.
    let rankScore: number;
    if (inForwardCorridor && totalDetourKm <= 6) {
      rankScore = totalDetourKm * 0.6 + endpointGapKm * 0.05;
    } else if (inForwardCorridor) {
      rankScore = Math.min(totalDetourKm, endpointGapKm * 1.4 + 2) + 0.1 * endpointGapKm;
    } else {
      rankScore = endpointGapKm * 1.5 + Math.min(totalDetourKm, 25) * 0.25;
    }

    ranked.push({ trip: t, rankScore });
  }

  return ranked
    .sort((a, b) => a.rankScore - b.rankScore || a.trip.combinedScoreKm - b.trip.combinedScoreKm)
    .map((item) => item.trip);
}
