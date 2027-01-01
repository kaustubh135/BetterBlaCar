import { decodePolylineSteps } from "../geo";
import type {
  AmenityItem,
  Coordinates,
  LocationSuggestion,
  NormalizedTrip,
  RideDetails,
  RidePreference,
  RideRoute,
  RoutePin,
  SearchContext,
} from "../types";

type JsonRecord = Record<string, unknown>;

function asRecord(val: unknown): JsonRecord | null {
  return val !== null && typeof val === "object" && !Array.isArray(val)
    ? (val as JsonRecord)
    : null;
}

function asArray(val: unknown): unknown[] {
  return Array.isArray(val) ? val : [];
}

function asString(val: unknown): string | undefined {
  return typeof val === "string" ? val : undefined;
}

function asNumber(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function parseCoordinates(raw: unknown): Coordinates | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const lat = asNumber(rec.latitude ?? rec.lat);
  const lng = asNumber(rec.longitude ?? rec.lng ?? rec.lon);
  if (lat === null || lng === null) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { latitude: lat, longitude: lng };
}

export function parseDurationMinutes(label: string | undefined): number | null {
  if (!label) return null;
  const match = /(?:(\d+)\s*d)?\s*(?:(\d+)\s*h)?\s*(\d+)?/i.exec(label.trim());
  if (!match) return null;
  const days = match[1] ? parseInt(match[1], 10) : 0;
  const hours = match[2] ? parseInt(match[2], 10) : 0;
  const mins = match[3] ? parseInt(match[3], 10) : 0;
  const total = days * 1440 + hours * 60 + mins;
  return total > 0 ? total : null;
}

function parsePrice(rawPrice: unknown): { amount: number | null; formatted: string; isFull: boolean } {
  const rec = asRecord(rawPrice);
  if (!rec) return { amount: null, formatted: "Full", isFull: true };

  const tokens = asArray(rec.tokenized_price ?? rec.tokenizedPrice);
  if (tokens.length === 0) {
    const label = asString(rec.label) ?? asString(rec.prefix) ?? "";
    const isFull = /full/i.test(label) || label === "";
    return { amount: null, formatted: label || "Full", isFull };
  }

  let currency = "";
  let intPart = "";
  let fracPart = "";
  for (const tok of tokens) {
    const t = asRecord(tok);
    if (!t) continue;
    const type = asString(t.token_type ?? t.type);
    const val = asString(t.token ?? t.value) ?? "";
    if (type === "CURRENCY") currency += val;
    else if (type === "INTEGER") intPart += val;
    else if (type === "FRACTION") fracPart += val;
  }

  const numericClean = `${intPart}${fracPart}`.replace(/[^\d.]/g, "");
  const amount = numericClean ? Number(numericClean) : null;
  const formatted = `${currency}${intPart}${fracPart}`.trim() || "—";
  return {
    amount: amount !== null && Number.isFinite(amount) ? amount : null,
    formatted,
    isFull: false,
  };
}

function parseDriver(rawProvider: unknown): NormalizedTrip["driver"] {
  const provider = asRecord(rawProvider);
  const profiles = asArray(provider?.profiles);
  const firstProfile = asRecord(profiles[0]);
  // /trip/search/map nests under .driver; /trip/search/v9 has { type: "DRIVER", name, ... }
  const driverObj = asRecord(firstProfile?.driver) ?? firstProfile;

  const name = asString(driverObj?.name) ?? asString(driverObj?.display_name) ?? "Driver";
  const rating = asNumber(driverObj?.rating);
  const avatarUrl = asString(driverObj?.avatar);
  const statusObj = asRecord(driverObj?.status);
  const verified = Boolean(statusObj?.verified);
  const superDriver = Boolean(statusObj?.super_driver ?? statusObj?.superDriver);

  return { name, rating, avatarUrl, verified, superDriver };
}

function parseEndpoint(rawEp: unknown): NormalizedTrip["departure"] | null {
  const ep = asRecord(rawEp);
  if (!ep) return null;
  const coords = parseCoordinates(ep.coordinates);
  if (!coords) return null;

  const location =
    asString(ep.primary_location ?? ep.primaryLocation) ??
    asString(asRecord(ep.address)?.primary) ??
    "Unknown";
  const secondaryLocation =
    asString(ep.secondary_location ?? ep.secondaryLocation) ??
    asString(asRecord(ep.address)?.secondary);
  const time = asString(ep.time) ?? "--:--";

  return { location, secondaryLocation, time, coordinates: coords };
}

export function buildTripUrl(
  tripId: string,
  source: string,
  context?: Partial<SearchContext>,
  originHost = "https://www.blablacar.in"
): string {
  const params = new URLSearchParams();
  params.set("source", source || "CARPOOLING");
  params.set("id", tripId);
  if (context?.requestedSeats) {
    params.set("requested_seats", String(context.requestedSeats));
  }
  if (context?.searchUuid) {
    params.set("search_uuid", context.searchUuid);
  }
  if (context?.searchFlowUuid) {
    params.set("search_flow_uuid", context.searchFlowUuid);
  }
  params.set("search_origin", "SEARCH");
  return `${originHost}/trip?${params.toString()}`;
}

export function parseTripItem(
  raw: unknown,
  fromSource: NormalizedTrip["fromSource"],
  context?: Partial<SearchContext>,
  originHost = "https://www.blablacar.in"
): NormalizedTrip | null {
  const item = asRecord(raw);
  if (!item) return null;

  const itemType = asString(item.type);
  if (itemType && itemType !== "TRIP") return null;

  const mm = asRecord(item.multimodal_id ?? item.multimodalId);
  const id = asString(mm?.id);
  if (!id) return null;
  const source = asString(mm?.source) ?? "CARPOOLING";

  const travel = asRecord(item.travel_details ?? item.travelDetails);
  const itinerary = asRecord(travel?.itinerary);
  const dep = parseEndpoint(itinerary?.departure);
  const arr = parseEndpoint(itinerary?.arrival);
  if (!dep || !arr) return null;

  const durationObj = asRecord(itinerary?.total_duration ?? itinerary?.totalDuration);
  const durationLabel = asString(durationObj?.label) ?? "";
  const durationMinutes = parseDurationMinutes(durationLabel);

  const amenities: AmenityItem[] = asArray(travel?.amenities)
    .map((a) => asRecord(a))
    .filter((a): a is JsonRecord => a !== null && typeof a.id === "string")
    .map((a) => ({
      id: a.id as string,
      label: asString(a.label) ?? (a.id as string),
    }));

  const hasInstantBooking = amenities.some((a) => a.id === "AUTOMATIC_APPROVAL");
  const hasAirConditioning = amenities.some((a) => a.id === "AIR_CONDITIONING");
  const hasMax2InBack = amenities.some((a) => a.id === "TWO_MAX_IN_THE_BACK");
  const driver = parseDriver(travel?.provider);
  const price = parsePrice(item.price);

  return {
    id,
    source,
    tripUrl: buildTripUrl(id, source, context, originHost),
    departure: dep,
    arrival: arr,
    durationLabel,
    durationMinutes,
    priceAmount: price.amount,
    priceFormatted: price.formatted,
    driver,
    amenities,
    hasInstantBooking,
    hasAirConditioning,
    hasMax2InBack,
    hasVerifiedDriver: driver.verified || driver.superDriver,
    isFull: price.isFull,
    fromSource,
  };
}

export interface ParsedSearchMap {
  trips: NormalizedTrip[];
  totalCount: number;
  searchUuid?: string;
}

export function parseSearchMapResponse(
  raw: unknown,
  context?: Partial<SearchContext>,
  originHost = "https://www.blablacar.in"
): ParsedSearchMap {
  const root = asRecord(raw);
  if (!root) return { trips: [], totalCount: 0 };

  const searchUuid = asString(root.search_uuid ?? root.searchUuid) ?? context?.searchUuid;
  const resultsMap = asRecord(root.results_map ?? root.resultsMap);
  if (!resultsMap) return { trips: [], totalCount: 0, searchUuid };

  const totalCount = asNumber(resultsMap.trips_count ?? resultsMap.tripsCount) ?? 0;
  const rawTrips = asArray(resultsMap.trips);

  const enrichedContext: Partial<SearchContext> = { ...context, searchUuid };
  const trips: NormalizedTrip[] = [];
  for (const item of rawTrips) {
    const parsed = parseTripItem(item, "map", enrichedContext, originHost);
    if (parsed) trips.push(parsed);
  }

  return { trips, totalCount, searchUuid };
}

export interface ParsedSearchV9 {
  trips: NormalizedTrip[];
  searchCoordinates?: { departure: Coordinates; arrival: Coordinates };
  searchUuid?: string;
  searchFlowUuid?: string;
  nextPageCursor?: string;
  totalCount?: number;
}

export function parseSearchV9Response(
  raw: unknown,
  fromSource: "search_v9" | "ssr" = "search_v9",
  context?: Partial<SearchContext>,
  originHost = "https://www.blablacar.in"
): ParsedSearchV9 {
  const root = asRecord(raw);
  if (!root) return { trips: [] };

  const searchUuid = asString(root.search_uuid ?? root.searchUuid) ?? context?.searchUuid;
  const searchFlowUuid =
    asString(root.search_flow_uuid ?? root.searchFlowUuid) ?? context?.searchFlowUuid;

  // Handle both raw API (`results`) and SSR cache (`resultsContent`)
  const results = asRecord(root.resultsContent ?? root.results);
  if (!results) return { trips: [], searchUuid, searchFlowUuid };

  const mapObj = asRecord(results.map);
  const rawSearchCoords = asRecord(mapObj?.search_coordinates ?? mapObj?.searchCoordinates);
  const depSearchCoord = parseCoordinates(rawSearchCoords?.departure);
  const arrSearchCoord = parseCoordinates(rawSearchCoords?.arrival);
  const searchCoordinates =
    depSearchCoord && arrSearchCoord
      ? { departure: depSearchCoord, arrival: arrSearchCoord }
      : undefined;

  const totalCount = asNumber(mapObj?.trips_count ?? mapObj?.tripsCount) ?? undefined;
  const pagination = asRecord(results.pagination);
  const nextPageCursor = asString(pagination?.next_cursor ?? pagination?.nextPageCursor);

  const rawItems = asArray(results.search_items ?? results.searchItems);
  const enrichedContext: Partial<SearchContext> = {
    ...context,
    searchUuid,
    searchFlowUuid,
  };

  const trips: NormalizedTrip[] = [];
  for (const item of rawItems) {
    const parsed = parseTripItem(item, fromSource, enrichedContext, originHost);
    if (parsed) trips.push(parsed);
  }

  return {
    trips,
    searchCoordinates,
    searchUuid,
    searchFlowUuid,
    nextPageCursor,
    totalCount,
  };
}

export function parseSsrCache(
  rawCache: unknown,
  originHost = "https://www.blablacar.in"
): ParsedSearchV9 | null {
  const cache = asRecord(rawCache);
  if (!cache) return null;

  for (const [key, entry] of Object.entries(cache)) {
    if (!key.includes("/trip/search/v9")) continue;
    const rec = asRecord(entry);
    const val = rec?.value ?? rec;
    const parsed = parseSearchV9Response(val, "ssr", undefined, originHost);
    if (parsed.trips.length > 0 || parsed.searchCoordinates) {
      return parsed;
    }
  }
  return null;
}

/**
 * Extracts and parses `window["__INFRASTRUCTURE__cache"]={...}` from an inline SSR <script> tag.
 */
export function extractSsrCacheFromScriptText(scriptText: string): unknown | null {
  const marker = 'window["__INFRASTRUCTURE__cache"]=';
  const idx = scriptText.indexOf(marker);
  if (idx === -1) return null;

  const raw = scriptText.slice(idx + marker.length).trimStart();
  if (!raw.startsWith("{")) return null;

  let depth = 0;
  let inStr = false;
  let escaped = false;
  let endPos = -1;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!;
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inStr = false;
    } else {
      if (ch === '"') inStr = true;
      else if (ch === "{") depth += 1;
      else if (ch === "}") {
        depth -= 1;
        if (depth === 0) {
          endPos = i + 1;
          break;
        }
      }
    }
  }

  if (endPos <= 0) return null;
  const jsonish = raw
    .slice(0, endPos)
    .replace(/(?<=[:,\[])undefined(?=[,\]}])/g, "null");
  try {
    return JSON.parse(jsonish);
  } catch {
    return null;
  }
}

export function parseRideRouteResponse(rideId: string, raw: unknown): RideRoute | null {
  const root = asRecord(raw);
  const route = asRecord(root?.route);
  if (!route) return null;

  const pins: RoutePin[] = [];
  for (const p of asArray(route.pins)) {
    const pin = asRecord(p);
    const place = asRecord(pin?.place);
    const coords = parseCoordinates(place?.coordinates);
    if (!pin || !place || !coords) continue;
    pins.push({
      pinType: asString(pin.pin_type ?? pin.pinType) ?? "STOP",
      city: asString(place.city) ?? "",
      address: asString(place.address) ?? "",
      coordinates: coords,
      mapUrl: asString(pin.map_url ?? pin.mapUrl),
    });
  }

  const polylines: string[] = [];
  for (const leg of asArray(route.legs)) {
    const legRec = asRecord(leg);
    for (const step of asArray(legRec?.steps)) {
      if (typeof step === "string" && step.length > 0) {
        polylines.push(step);
      }
    }
  }

  return {
    rideId,
    fetchedAt: Date.now(),
    pins,
    polylines,
    decodedPath: decodePolylineSteps(polylines),
  };
}

/**
 * Parses GET /ride/v3 responses for optional car model/color (trip_conditions[].driver.preferences[type="VEHICLE"]),
 * electric vehicle status, preferences, and driver comment.
 */
export function parseRideDetailsResponse(rideId: string, raw: unknown): RideDetails | null {
  const root = asRecord(raw);
  if (!root) return null;

  const tripConditions = asArray(root.trip_conditions ?? root.tripConditions);
  let driver: JsonRecord | null = null;
  let carrierVehicleTitle: string | undefined;

  for (const entry of tripConditions) {
    const rec = asRecord(entry);
    if (!rec) continue;
    if (!driver) {
      const candidateDriver = asRecord(rec.driver);
      if (candidateDriver) driver = candidateDriver;
    }
    if (!carrierVehicleTitle) {
      const vehInfo = asRecord(rec.vehicles_information ?? rec.vehiclesInformation);
      for (const carrier of asArray(vehInfo?.carriers)) {
        const title = asString(asRecord(asRecord(carrier)?.vehicle)?.title)?.trim();
        if (title) {
          carrierVehicleTitle = title;
          break;
        }
      }
    }
  }

  // Fallback for flat shapes if ever encountered
  if (!driver) driver = asRecord(root.driver);

  const rawPrefs = asArray(driver?.preferences);
  const preferences: RidePreference[] = [];
  let vehicle: string | undefined;
  let isElectric = false;

  for (const item of rawPrefs) {
    const rec = asRecord(item);
    const type = asString(rec?.type);
    const label = asString(rec?.label)?.trim();
    if (!type || !label) continue;
    preferences.push({ type, label });
    if (type === "VEHICLE" && !vehicle) {
      vehicle = label;
    } else if (type === "ELECTRIC_VEHICLE") {
      isElectric = true;
    }
  }

  if (!vehicle) {
    vehicle = carrierVehicleTitle ?? asString(asRecord(root.vehicle)?.title)?.trim();
  }

  let driverMessage: string | undefined;
  const profile = asRecord(driver?.profile);
  for (const entry of asArray(profile?.info)) {
    const rec = asRecord(entry);
    const msg = asString(
      asRecord(rec?.driver_message ?? rec?.driverMessage)?.message
    )?.trim();
    if (msg) {
      driverMessage = msg;
      break;
    }
  }

  if (!driver && !vehicle && preferences.length === 0) return null;

  return {
    rideId,
    fetchedAt: Date.now(),
    vehicle,
    isElectric,
    preferences,
    driverMessage,
  };
}

export function parseLocationSuggestionsResponse(raw: unknown): LocationSuggestion[] {
  return asArray(raw)
    .map((item) => asRecord(item))
    .filter((rec): rec is JsonRecord => rec !== null && typeof rec.id === "string")
    .map((rec) => ({
      id: rec.id as string,
      address: asString(rec.address) ?? "",
      mainText: asString(rec.main_text ?? rec.mainText) ?? "",
      secondaryText: asString(rec.secondary_text ?? rec.secondaryText),
      precise: Boolean(rec.precise),
      types: asArray(rec.types).filter((t): t is string => typeof t === "string"),
    }));
}

export function parseLocationDetailsResponse(
  raw: unknown
): { name: string; coordinates: Coordinates; precise: boolean } | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const coords = parseCoordinates(rec);
  if (!coords) return null;
  const name =
    asString(rec.formatted_address ?? rec.formattedAddress) ??
    asString(rec.name) ??
    asString(rec.city) ??
    "Selected Location";
  return {
    name,
    coordinates: coords,
    precise: Boolean(rec.precise),
  };
}
