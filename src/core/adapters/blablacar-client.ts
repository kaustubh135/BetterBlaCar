import {
  parseLocationDetailsResponse,
  parseLocationSuggestionsResponse,
  parseRideDetailsResponse,
  parseRideRouteResponse,
  parseSearchMapResponse,
  parseSearchV9Response,
} from "./blablacar-parser";
import { ClientCache } from "../cache/route-cache";
import type {
  CapturedHeaders,
  Coordinates,
  LocationSuggestion,
  NormalizedTrip,
  RideDetails,
  RideRoute,
  SearchContext,
  ServerFacetKey,
  ServerFacetState,
  SessionHealth,
} from "../types";

const SERVER_FACET_KEYS: ServerFacetKey[] = [
  "power",
  "electric_vehicle",
  "smokers",
  "pets",
];

/**
 * Returns a deterministic cache key string for active server-side BlaBlaCar facets.
 */
export function buildServerFacetKey(facets?: Partial<ServerFacetState>): string {
  if (!facets) return "";
  return SERVER_FACET_KEYS.filter((k) => facets[k] === true).join("|");
}

export interface HttpResponsePayload {
  status: number;
  ok: boolean;
  bodyText: string;
  contentType?: string;
}

export type PageTransport = (
  url: string,
  headers: Record<string, string>
) => Promise<HttpResponsePayload>;

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function isBotChallengeResponse(res: HttpResponsePayload): boolean {
  if (res.status === 403 || res.status === 429) return true;
  if (res.contentType?.includes("text/html") && /captcha-delivery\.com|datadome/i.test(res.bodyText)) {
    return true;
  }
  return false;
}

/**
 * Polite, rate-limited, circuit-broken BlaBlaCar edge API client.
 * Runs exclusively via the host browser's same-origin fetch bridge with zero evasion logic.
 */
export class BlaBlaCarClient {
  private readonly transport: PageTransport;
  private readonly cache: ClientCache;
  private readonly minDelayMs: number;
  private readonly edgeBaseUrl: string;
  private readonly webOrigin: string;

  private capturedHeaders: CapturedHeaders = {};
  private queue: Promise<unknown> = Promise.resolve();
  private lastRequestAt = 0;

  private health: SessionHealth = {
    authMode: "unknown",
    circuitBreakerTripped: false,
    lastStatus: null,
    lastError: null,
    requestsMade: 0,
    hasCapturedHeaders: false,
  };

  private healthListeners = new Set<(h: SessionHealth) => void>();

  constructor(options: {
    transport: PageTransport;
    cache: ClientCache;
    minDelayMs?: number;
    edgeBaseUrl?: string;
    webOrigin?: string;
  }) {
    this.transport = options.transport;
    this.cache = options.cache;
    this.minDelayMs = options.minDelayMs ?? 1200;
    this.edgeBaseUrl = options.edgeBaseUrl ?? "https://edge.blablacar.in";
    this.webOrigin = options.webOrigin ?? "https://www.blablacar.in";
  }

  onHealthChange(listener: (h: SessionHealth) => void): () => void {
    this.healthListeners.add(listener);
    listener({ ...this.health });
    return () => this.healthListeners.delete(listener);
  }

  getHealth(): SessionHealth {
    return { ...this.health };
  }

  updateCapturedHeaders(headers: Partial<CapturedHeaders>): void {
    this.capturedHeaders = { ...this.capturedHeaders, ...headers };
    this.health.hasCapturedHeaders = Boolean(
      this.capturedHeaders["x-visitor-id"] || this.capturedHeaders["x-client"]
    );
    this.emitHealth();
  }

  setAuthMode(mode: SessionHealth["authMode"]): void {
    if (this.health.authMode !== mode) {
      this.health.authMode = mode;
      this.emitHealth();
    }
  }

  resetCircuitBreaker(): void {
    this.health.circuitBreakerTripped = false;
    this.health.lastError = null;
    this.emitHealth();
  }

  private emitHealth(): void {
    const snap = { ...this.health };
    for (const fn of this.healthListeners) fn(snap);
  }

  private buildHeaders(
    endpointLabel: string,
    codegenVersion: string,
    bcp47Locale = false
  ): Record<string, string> {
    const rawLocale = this.capturedHeaders["x-locale"] ?? "en_IN";
    const locale = bcp47Locale ? rawLocale.replace("_", "-") : rawLocale;
    const headers: Record<string, string> = {
      "x-client": this.capturedHeaders["x-client"] ?? "SPA|1.0.0",
      "x-locale": locale,
      "x-currency": this.capturedHeaders["x-currency"] ?? "INR",
      "x-correlation-id": generateUuid(),
      "x-blablacar-openapi-codegen-endpoint": endpointLabel,
      "x-blablacar-openapi-codegen-type": "typescript",
      "x-blablacar-openapi-codegen-version": codegenVersion,
    };
    if (this.capturedHeaders["x-visitor-id"]) {
      headers["x-visitor-id"] = this.capturedHeaders["x-visitor-id"];
    }
    return headers;
  }

  private enqueue<T>(fn: () => Promise<T>, respectMinDelay = true): Promise<T> {
    const run = async (): Promise<T> => {
      if (this.health.circuitBreakerTripped) {
        throw new Error(
          this.health.lastError ??
            "Paused automatically after receiving a challenge/rate-limit response."
        );
      }

      if (respectMinDelay && this.lastRequestAt > 0) {
        const waitMs = this.lastRequestAt + this.minDelayMs - Date.now();
        if (waitMs > 0) {
          await new Promise((r) => setTimeout(r, waitMs));
        }
      }

      this.lastRequestAt = Date.now();
      return fn();
    };

    const next = this.queue.then(run, run);
    this.queue = next.catch(() => undefined);
    return next;
  }

  private async requestJson(
    url: string,
    endpointLabel: string,
    codegenVersion: string,
    respectMinDelay = true,
    bcp47Locale = false
  ): Promise<unknown> {
    return this.enqueue(async () => {
      const res = await this.transport(
        url,
        this.buildHeaders(endpointLabel, codegenVersion, bcp47Locale)
      );
      this.health.requestsMade += 1;
      this.health.lastStatus = res.status;

      if (isBotChallengeResponse(res)) {
        this.health.circuitBreakerTripped = true;
        this.health.lastError = `Paused on HTTP ${res.status} protection check. Complete any verification directly on blablacar.in before continuing.`;
        this.emitHealth();
        throw new Error(this.health.lastError);
      }

      if (!res.ok) {
        this.health.lastError = `HTTP ${res.status} from ${endpointLabel}`;
        this.emitHealth();
        throw new Error(this.health.lastError);
      }

      this.health.lastError = null;
      this.emitHealth();
      return JSON.parse(res.bodyText);
    }, respectMinDelay);
  }

  /**
   * Fetches the full map ride set (/trip/search/map) in one single request,
   * optionally forwarding server-side facet filters like f[power]=true.
   */
  async fetchSearchMap(
    context: SearchContext,
    serverFacets?: Partial<ServerFacetState>
  ): Promise<{
    trips: NormalizedTrip[];
    totalCount: number;
    searchUuid?: string;
  }> {
    if (!context.searchCoordinates) {
      throw new Error("Search coordinates unavailable yet. Wait for search results or select locations.");
    }
    const { departure, arrival } = context.searchCoordinates;
    const params = new URLSearchParams();
    params.set(
      "departure_center",
      `${departure.latitude.toFixed(6)},${departure.longitude.toFixed(6)}`
    );
    params.set(
      "arrival_center",
      `${arrival.latitude.toFixed(6)},${arrival.longitude.toFixed(6)}`
    );
    if (context.departureDate) params.set("departure_date", context.departureDate);
    params.set("requested_seats", String(context.requestedSeats || 1));
    params.set("supply", context.supply || "CARPOOLING");
    if (context.searchUuid) params.set("search_uuid", context.searchUuid);
    if (context.searchFlowUuid) params.set("search_flow_uuid", context.searchFlowUuid);
    params.set("search_origin", "SEARCH");
    params.set("jrny_stp", "ONE_WAY");
    if (serverFacets) {
      for (const key of SERVER_FACET_KEYS) {
        if (serverFacets[key]) {
          params.set(`f[${key}]`, "true");
        }
      }
    }

    const url = `${this.edgeBaseUrl}/trip/search/map?${params.toString()}`;
    const json = await this.requestJson(url, "GET /trip/search/map", "4.2247.0", false);
    return parseSearchMapResponse(json, context, this.webOrigin);
  }

  /**
   * Fetches one paginated page of /trip/search/v9 if needed as fallback.
   */
  async fetchSearchV9Page(context: SearchContext, cursor?: string) {
    const params = new URLSearchParams();
    if (context.fromPlaceId) params.set("from_place_id", context.fromPlaceId);
    else if (context.fromLabel) params.set("from_address", context.fromLabel);
    if (context.toPlaceId) params.set("to_place_id", context.toPlaceId);
    else if (context.toLabel) params.set("to_address", context.toLabel);
    if (context.departureDate) params.set("departure_date", context.departureDate);
    params.set("requested_seats", String(context.requestedSeats || 1));
    params.set("supply", context.supply || "CARPOOLING");
    if (cursor) params.set("from_cursor", cursor);
    if (context.searchUuid) params.set("search_uuid", context.searchUuid);
    if (context.searchFlowUuid) params.set("search_flow_uuid", context.searchFlowUuid);
    params.set("search_origin", "SEARCH");
    params.set("jrny_stp", "ONE_WAY");

    const url = `${this.edgeBaseUrl}/trip/search/v9?${params.toString()}`;
    const json = await this.requestJson(url, "GET /trip/search/v9", "4.2195.0", true);
    return parseSearchV9Response(json, "search_v9", context, this.webOrigin);
  }

  /**
   * Lazily fetches /ride-route?rideId=<id> with local IndexedDB caching and strict pacing.
   */
  async getRideRoute(rideId: string): Promise<RideRoute | null> {
    const cached = await this.cache.getRoute(rideId);
    if (cached) return cached;

    const url = `${this.edgeBaseUrl}/ride-route?rideId=${encodeURIComponent(rideId)}`;
    const json = await this.requestJson(url, "GET /ride-route", "4.2195.0", true);
    const parsed = parseRideRouteResponse(rideId, json);
    if (parsed) {
      await this.cache.putRoute(parsed);
    }
    return parsed;
  }

  /**
   * Lazily fetches GET /ride/v3 for a single ride to surface optional vehicle info & driver note.
   * Cached locally for 6h and strictly rate-limited (never called during bulk route scans).
   */
  async getRideDetails(
    trip: Pick<NormalizedTrip, "id" | "source">,
    context?: Partial<SearchContext>
  ): Promise<RideDetails | null> {
    const cached = await this.cache.getRideDetails(trip.id);
    if (cached) return cached;

    const params = new URLSearchParams();
    params.set("source", trip.source || "CARPOOLING");
    params.set("id", trip.id);
    if (context?.requestedSeats) {
      params.set("requested_seats", String(context.requestedSeats));
    }
    params.set("search_origin", "SEARCH");
    if (context?.searchUuid) params.set("search_uuid", context.searchUuid);
    if (context?.searchFlowUuid) params.set("search_flow_uuid", context.searchFlowUuid);
    params.set("jrny_stp", "ONE_WAY");

    const url = `${this.edgeBaseUrl}/ride/v3?${params.toString()}`;
    const json = await this.requestJson(url, "GET /ride/v3", "4.2195.0", true);
    const parsed = parseRideDetailsResponse(trip.id, json);
    if (parsed) {
      await this.cache.putRideDetails(parsed);
    }
    return parsed;
  }

  async suggestLocations(query: string): Promise<LocationSuggestion[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const params = new URLSearchParams({
      query: trimmed,
      with_user_history: "true",
    });
    const url = `${this.edgeBaseUrl}/location/suggestions?${params.toString()}`;
    const json = await this.requestJson(url, "GET /location/suggestions", "4.2211.0", false, true);
    return parseLocationSuggestionsResponse(json);
  }

  async resolvePlaceCoordinates(
    placeId: string
  ): Promise<{ name: string; coordinates: Coordinates } | null> {
    const cached = await this.cache.getPlace(placeId);
    if (cached) {
      return { name: cached.name, coordinates: cached.coordinates };
    }
    const params = new URLSearchParams({ id: placeId });
    const url = `${this.edgeBaseUrl}/location/details?${params.toString()}`;
    const json = await this.requestJson(url, "GET /location/details", "4.2211.0", false, true);
    const details = parseLocationDetailsResponse(json);
    if (details) {
      await this.cache.putPlace(placeId, details.name, details.coordinates);
      return { name: details.name, coordinates: details.coordinates };
    }
    return null;
  }
}
