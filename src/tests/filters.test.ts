import { describe, expect, it } from "vitest";
import {
  collectAreaOptions,
  DEFAULT_FILTER_STATE,
  extractRouteEndpointAddresses,
  filterAndSortTrips,
  getCorridorCandidates,
  mergeTrips,
  scoreTrips,
} from "../core/filters";
import type { NormalizedTrip, RideRoute } from "../core/types";

const goregaon = { latitude: 19.166256, longitude: 72.852569 };
const kharadi = { latitude: 18.553931, longitude: 73.947625 };

function makeTrip(overrides: Partial<NormalizedTrip> & { id: string }): NormalizedTrip {
  return {
    source: "CARPOOLING",
    tripUrl: `https://www.blablacar.in/trip?id=${overrides.id}`,
    departure: {
      location: "Mumbai",
      time: "08:00",
      coordinates: { latitude: 19.167, longitude: 72.853 },
    },
    arrival: {
      location: "Pune",
      time: "11:00",
      coordinates: { latitude: 18.554, longitude: 73.948 },
    },
    durationLabel: "3h00",
    durationMinutes: 180,
    priceAmount: 450,
    priceFormatted: "₹450.00",
    driver: { name: "Driver", rating: 4.9, verified: true, superDriver: false },
    amenities: [],
    hasInstantBooking: false,
    hasAirConditioning: false,
    hasMax2InBack: false,
    hasVerifiedDriver: true,
    isFull: false,
    fromSource: "map",
    ...overrides,
  };
}

describe("filtering, corridor matching, and deduplication", () => {
  it("filters rides by BOTH pickup AND dropoff radius", () => {
    const exactMatch = makeTrip({ id: "exact" });
    const goregaonToBaner = makeTrip({
      id: "baner",
      arrival: {
        location: "Pune",
        time: "11:00",
        coordinates: { latitude: 18.570975, longitude: 73.774744 }, // ~18km from Kharadi
      },
    });
    const panvelToKharadi = makeTrip({
      id: "panvel",
      departure: {
        location: "Panvel",
        time: "08:00",
        coordinates: { latitude: 19.046242, longitude: 73.072561 }, // ~26km from Goregaon
      },
    });

    const scored = scoreTrips(
      [exactMatch, goregaonToBaner, panvelToKharadi],
      goregaon,
      kharadi,
      new Map(),
      false
    );
    const filtered = filterAndSortTrips(scored, {
      ...DEFAULT_FILTER_STATE,
      maxPickupKm: 5,
      maxDropoffKm: 5,
    });

    expect(filtered.map((t) => t.id)).toEqual(["exact"]);
  });

  it("matches pass-through corridor rides when route passes near both anchors in forward order", () => {
    const borivaliToHadapsar = makeTrip({
      id: "corridor",
      departure: {
        location: "Borivali",
        time: "07:30",
        coordinates: { latitude: 19.23, longitude: 72.85 }, // ~7km north of Goregaon
      },
      arrival: {
        location: "Hadapsar",
        time: "11:00",
        coordinates: { latitude: 18.50, longitude: 73.98 }, // ~7km south of Kharadi
      },
    });

    const route: RideRoute = {
      rideId: "corridor",
      fetchedAt: Date.now(),
      pins: [],
      polylines: [],
      decodedPath: [
        { latitude: 19.23, longitude: 72.85 },
        { latitude: 19.166, longitude: 72.853 }, // passes right by Goregaon
        { latitude: 18.554, longitude: 73.948 }, // passes right by Kharadi
        { latitude: 18.50, longitude: 73.98 },
      ],
    };

    const routes = new Map<string, RideRoute>([["corridor", route]]);
    const scored = scoreTrips([borivaliToHadapsar], goregaon, kharadi, routes, true);
    const filtered = filterAndSortTrips(scored, {
      ...DEFAULT_FILTER_STATE,
      maxPickupKm: 2,
      maxDropoffKm: 2,
      useCorridorMatch: true,
    });

    expect(filtered).toHaveLength(1);
    expect(filtered[0]!.corridorForward).toBe(true);
    expect(filtered[0]!.effectivePickupKm).toBeLessThan(0.5);
  });

  it("defaults to Any distance sorted closest-first and supports custom departure time ranges", () => {
    expect(DEFAULT_FILTER_STATE.maxPickupKm).toBeNull();
    expect(DEFAULT_FILTER_STATE.maxDropoffKm).toBeNull();

    const early = makeTrip({ id: "early", departure: { location: "Mumbai", time: "06:15", coordinates: goregaon } });
    const mid = makeTrip({ id: "mid", departure: { location: "Mumbai", time: "08:45", coordinates: goregaon } });
    const late = makeTrip({ id: "late", departure: { location: "Mumbai", time: "23:10", coordinates: goregaon } });
    const overnight = makeTrip({ id: "night", departure: { location: "Mumbai", time: "01:30", coordinates: goregaon } });

    const scored = scoreTrips([early, mid, late, overnight], goregaon, kharadi, new Map(), false);
    expect(filterAndSortTrips(scored, DEFAULT_FILTER_STATE)).toHaveLength(4);

    // Standard daytime range 07:30 – 11:30
    const day = filterAndSortTrips(scored, {
      ...DEFAULT_FILTER_STATE,
      departureTimeMin: 7 * 60 + 30,
      departureTimeMax: 11 * 60 + 30,
    });
    expect(day.map((t) => t.id)).toEqual(["mid"]);

    // Overnight wraparound range 22:00 – 03:00
    const wrap = filterAndSortTrips(scored, {
      ...DEFAULT_FILTER_STATE,
      departureTimeMin: 22 * 60,
      departureTimeMax: 3 * 60,
    });
    expect(wrap.map((t) => t.id).sort()).toEqual(["late", "night"]);
  });

  it("prefers richer 'map' source over 'ssr' when merging duplicate rides", () => {
    const ssr = makeTrip({ id: "t1", fromSource: "ssr", priceAmount: 400 });
    const map = makeTrip({ id: "t1", fromSource: "map", priceAmount: 420 });
    const merged = mergeTrips([ssr], [map]);
    expect(merged).toHaveLength(1);
    expect(merged[0]!.fromSource).toBe("map");
    expect(merged[0]!.priceAmount).toBe(420);
  });

  it("collects hybrid outer-margin and forward-detour candidates excluding fetched or strict matches", () => {
    const juinagar = { latitude: 19.0558, longitude: 73.0155 };
    const strict = makeTrip({
      id: "strict",
      departure: {
        location: "Juinagar",
        time: "08:00",
        coordinates: juinagar,
      },
    });
    const nearOuter = makeTrip({
      id: "nearOuter",
      departure: {
        location: "Airoli Side",
        time: "08:00",
        coordinates: { latitude: 19.12, longitude: 72.99 }, // side/dogleg start within +8 km
      },
      arrival: {
        location: "Hadapsar",
        time: "11:15",
        coordinates: { latitude: 18.50, longitude: 73.99 }, // ~7 km past/side of Kharadi
      },
    });
    const upstreamGoregaon = makeTrip({
      id: "upstreamGoregaon",
      departure: {
        location: "Goregaon",
        time: "07:30",
        coordinates: goregaon, // ~20.8 km upstream, low forward detour (< 5 km) via Juinagar -> Kharadi
      },
    });
    const panvelBehind = makeTrip({
      id: "panvelBehind",
      departure: {
        location: "Panvel",
        time: "08:15",
        coordinates: { latitude: 18.99, longitude: 73.12 }, // ~13 km ahead toward Pune (past Juinagar)
      },
    });
    const farOffCorridor = makeTrip({
      id: "farOffCorridor",
      departure: {
        location: "Alibaug",
        time: "08:00",
        coordinates: { latitude: 18.64, longitude: 72.87 }, // wrong corridor (>15 km detour and > outer margin)
      },
    });

    const scored = scoreTrips(
      [strict, nearOuter, upstreamGoregaon, panvelBehind, farOffCorridor],
      juinagar,
      kharadi,
      new Map(),
      true
    );
    const filters = { ...DEFAULT_FILTER_STATE, maxPickupKm: 4, maxDropoffKm: 4 };

    const candidates = getCorridorCandidates(scored, filters, new Set(), juinagar, kharadi);
    expect(candidates.map((c) => c.id)).toContain("nearOuter");
    expect(candidates.map((c) => c.id)).toContain("upstreamGoregaon");
    // Low-detour upstream pass-through should rank ahead of larger-detour dogleg near-miss
    expect(candidates.indexOf(candidates.find((c) => c.id === "upstreamGoregaon")!)).toBeLessThan(
      candidates.indexOf(candidates.find((c) => c.id === "nearOuter")!)
    );
    expect(candidates.map((c) => c.id)).not.toContain("strict");
    expect(candidates.map((c) => c.id)).not.toContain("panvelBehind");
    expect(candidates.map((c) => c.id)).not.toContain("farOffCorridor");

    const afterFetched = getCorridorCandidates(
      scored,
      filters,
      new Set(["nearOuter", "upstreamGoregaon"]),
      juinagar,
      kharadi
    );
    expect(afterFetched).toHaveLength(0);

    const unlimitedFilters = { ...filters, maxPickupKm: null, maxDropoffKm: null };
    expect(getCorridorCandidates(scored, unlimitedFilters, new Set(), juinagar, kharadi)).toHaveLength(0);
  });

  it("supports Unlimited (null) radius filtering and AC / Max 2 in back filters", () => {
    const closeAc2Back = makeTrip({
      id: "closeAc2Back",
      hasAirConditioning: true,
      hasMax2InBack: true,
    });
    const farPuneAc = makeTrip({
      id: "farPuneAc",
      hasAirConditioning: true,
      hasMax2InBack: false,
      arrival: {
        location: "Hinjewadi",
        time: "11:30",
        coordinates: { latitude: 18.5913, longitude: 73.7389 }, // >22 km from Kharadi
      },
    });

    const scored = scoreTrips([farPuneAc, closeAc2Back], goregaon, kharadi, new Map(), true);

    // One-sided unlimited dropoff keeps closest first
    const oneSidedAny = filterAndSortTrips(scored, {
      ...DEFAULT_FILTER_STATE,
      maxPickupKm: 5,
      maxDropoffKm: null,
    });
    expect(oneSidedAny.map((t) => t.id)).toEqual(["closeAc2Back", "farPuneAc"]);

    const acAnd2BackOnly = filterAndSortTrips(scored, {
      ...DEFAULT_FILTER_STATE,
      maxPickupKm: null,
      maxDropoffKm: null,
      acOnly: true,
      max2BackOnly: true,
    });
    expect(acAnd2BackOnly.map((t) => t.id)).toEqual(["closeAc2Back"]);
  });

  it("collects source/destination area options and filters by multi-select area and driver addresses", () => {
    const t1 = makeTrip({
      id: "t1",
      departure: {
        location: "Mumbai",
        time: "08:00",
        coordinates: goregaon,
      },
      arrival: {
        location: "Pune",
        time: "11:00",
        coordinates: kharadi,
      },
    });
    const t2 = makeTrip({
      id: "t2",
      departure: {
        location: "Navi Mumbai",
        time: "09:00",
        coordinates: { latitude: 19.07, longitude: 73.0 },
      },
      arrival: {
        location: "Pimpri-Chinchwad",
        time: "12:00",
        coordinates: { latitude: 18.62, longitude: 73.8 },
      },
    });
    const t3 = makeTrip({
      id: "t3",
      departure: {
        location: "Mumbai",
        time: "10:00",
        coordinates: goregaon,
      },
      arrival: {
        location: "Pimpri-Chinchwad",
        time: "13:00",
        coordinates: { latitude: 18.62, longitude: 73.8 },
      },
    });

    const areas = collectAreaOptions([t1, t2, t3]);
    expect(areas.departureAreas).toEqual([
      { name: "Mumbai", count: 2 },
      { name: "Navi Mumbai", count: 1 },
    ]);
    expect(areas.arrivalAreas).toEqual([
      { name: "Pimpri-Chinchwad", count: 2 },
      { name: "Pune", count: 1 },
    ]);

    const routeForT1: RideRoute = {
      rideId: "t1",
      fetchedAt: Date.now(),
      pins: [
        {
          pinType: "ACTIVE",
          city: "Mumbai",
          address: "Royal Palms Estate, Goregaon East",
          coordinates: goregaon,
        },
        {
          pinType: "ARRIVAL",
          city: "Pune",
          address: "EON IT Park, Kharadi, Pune",
          coordinates: kharadi,
        },
      ],
      polylines: [],
      decodedPath: [],
    };
    const extracted = extractRouteEndpointAddresses(routeForT1, t1);
    expect(extracted.pickupAddress).toBe("Royal Palms Estate, Goregaon East");
    expect(extracted.dropoffAddress).toBe("EON IT Park, Kharadi, Pune");

    const routes = new Map<string, RideRoute>([["t1", routeForT1]]);
    const scored = scoreTrips([t1, t2, t3], goregaon, kharadi, routes, true);

    const byArea = filterAndSortTrips(scored, {
      ...DEFAULT_FILTER_STATE,
      maxPickupKm: null,
      maxDropoffKm: null,
      selectedDepartureAreas: ["Mumbai"],
      selectedArrivalAreas: ["Pimpri-Chinchwad"],
    });
    expect(byArea.map((t) => t.id)).toEqual(["t3"]);

    const byLoadedAddress = filterAndSortTrips(scored, {
      ...DEFAULT_FILTER_STATE,
      maxPickupKm: null,
      maxDropoffKm: null,
      departureAddressQuery: "royal palms",
      arrivalAddressQuery: "eon it park",
    });
    expect(byLoadedAddress.map((t) => t.id)).toEqual(["t1"]);
  });

  it("scopes on-route candidates to active metadata/address filters unless ignoreMetadataFilters is set", () => {
    const cheapAc = makeTrip({
      id: "c1",
      priceAmount: 420,
      hasAirConditioning: true,
      departure: { location: "Andheri", time: "08:00", coordinates: { latitude: 19.11, longitude: 72.86 } },
    });
    const priceyNoAc = makeTrip({
      id: "c2",
      priceAmount: 650,
      hasAirConditioning: false,
      departure: { location: "Borivali", time: "08:00", coordinates: { latitude: 19.23, longitude: 72.86 } },
    });
    const scored = scoreTrips([cheapAc, priceyNoAc], goregaon, kharadi, new Map(), true);
    const activeFilters = {
      ...DEFAULT_FILTER_STATE,
      maxPickupKm: 3,
      maxDropoffKm: 3,
      maxPrice: 500,
      acOnly: true,
      departureAddressQuery: "andheri",
    };

    const filtered = getCorridorCandidates(scored, activeFilters, new Set(), goregaon, kharadi);
    expect(filtered.map((t) => t.id)).toEqual(["c1"]);

    const unfiltered = getCorridorCandidates(scored, activeFilters, new Set(), goregaon, kharadi, {
      ignoreMetadataFilters: true,
    });
    expect(unfiltered.map((t) => t.id).sort()).toEqual(["c1", "c2"]);
  });
});
