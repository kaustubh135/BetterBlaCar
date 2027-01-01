import { h, render } from "preact";
import leafletCss from "leaflet/dist/leaflet.css?raw";
import appCss from "../../ui/styles.css?raw";
import { BlaBlaCarClient, type PageTransport } from "../../core/adapters/blablacar-client";
import { computeCorridorViewbox } from "../../core/adapters/nominatim";
import {
  parseRideRouteResponse,
  parseSearchMapResponse,
  parseSearchV9Response,
  parseSsrCache,
} from "../../core/adapters/blablacar-parser";
import {
  isBlaBlaCarSearchUrl,
  parseSearchContextFromUrl,
} from "../../core/adapters/search-context";
import { ClientCache } from "../../core/cache/route-cache";
import { mergeTrips } from "../../core/filters";
import type {
  AuthMode,
  CapturedHeaders,
  Coordinates,
  LocationSuggestion,
  NormalizedTrip,
  SearchContext,
} from "../../core/types";
import { App, type AppControllerState } from "../../ui/components/App";

export interface OverlayMountOptions {
  transport: PageTransport;
  geocodeNominatim: (query: string, countryCode?: string, viewbox?: string) => Promise<LocationSuggestion[]>;
  inIncognito: boolean;
  onOpenIncognito?: () => Promise<{
    ok: boolean;
    extensionEnabledInIncognito?: boolean;
    error?: string;
  }>;
  webOrigin?: string;
  edgeBaseUrl?: string;
}

export interface OverlayController {
  handleUrlChanged: (href: string) => void;
  handleCapturedHeaders: (headers: CapturedHeaders) => void;
  handleAuthMode: (authMode: AuthMode) => void;
  handleSsrCache: (rawCache: unknown) => void;
  handlePassiveApiResponse: (
    endpoint: "search_v9" | "search_map" | "ride_route" | "ride_details",
    url: string,
    payload: unknown
  ) => void;
  toggleOverlay: () => { ok: boolean; isOpen?: boolean; reason?: string };
  getStatusSnapshot: () => {
    isSearchPage: boolean;
    isOpen: boolean;
    tripsCount: number;
    totalAvailableCount: number | null;
    authMode: AuthMode;
    fromLabel?: string;
    toLabel?: string;
  };
}

/**
 * Mounts BetterBlaCar inside an isolated Shadow DOM host and wires search state, caching,
 * passive intercept handling, and place resolution. Shared by Extension and Userscript builds.
 */
export function mountBetterBlaCarOverlay(options: OverlayMountOptions): OverlayController {
  const ROOT_ID = "betterblacar-shadow-host";
  const existingHost = document.getElementById(ROOT_ID);
  if (existingHost) {
    existingHost.remove();
  }

  const host = document.createElement("div");
  host.id = ROOT_ID;
  (document.documentElement || document.body).appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });

  const leafletStyle = document.createElement("style");
  leafletStyle.textContent = leafletCss;
  shadow.appendChild(leafletStyle);

  const appStyle = document.createElement("style");
  appStyle.textContent = appCss;
  shadow.appendChild(appStyle);

  const mountNode = document.createElement("div");
  shadow.appendChild(mountNode);

  const cache = new ClientCache();
  const webOrigin = options.webOrigin ?? window.location.origin;
  const edgeBaseUrl =
    options.edgeBaseUrl ?? `https://${window.location.hostname.replace(/^www\./, "edge.")}`;

  const client = new BlaBlaCarClient({
    transport: options.transport,
    cache,
    minDelayMs: 1200,
    edgeBaseUrl,
    webOrigin,
  });

  let cachedCoords: { departure: Coordinates; arrival: Coordinates } | undefined;
  let state: AppControllerState = {
    isSearchPage: isBlaBlaCarSearchUrl(window.location.href),
    context: parseSearchContextFromUrl(window.location.href),
    trips: [],
    totalAvailableCount: null,
  };
  let isOpen = false;
  let lastSearchRouteKey = getSearchRouteKey(state.context);

  function getSearchRouteKey(ctx: SearchContext | null): string {
    if (!ctx) return "";
    return `${ctx.fromPlaceId ?? ctx.fromLabel}|${ctx.toPlaceId ?? ctx.toLabel}|${ctx.departureDate}|${ctx.requestedSeats}`;
  }

  function detectAuthModeFromDom() {
    if (client.getHealth().authMode !== "unknown") return;
    if (options.inIncognito) {
      client.setAuthMode("guest");
      return;
    }
    const loginLink = document.querySelector('a[href*="/login"], a[href*="/register"]');
    if (loginLink) {
      client.setAuthMode("guest");
    }
  }

  function syncTrips(
    incoming: NormalizedTrip[],
    totalCount?: number,
    resolvedCoords?: { departure: Coordinates; arrival: Coordinates }
  ) {
    if (resolvedCoords) {
      cachedCoords = resolvedCoords;
    }
    state = {
      ...state,
      context:
        state.context && resolvedCoords && !state.context.searchCoordinates
          ? { ...state.context, searchCoordinates: resolvedCoords }
          : state.context,
      trips: mergeTrips(state.trips, incoming),
      totalAvailableCount: totalCount ?? state.totalAvailableCount,
    };
    renderApp();
  }

  function handleUrlChanged(href: string) {
    const isSearch = isBlaBlaCarSearchUrl(href);
    const nextCtx = parseSearchContextFromUrl(href, cachedCoords);
    const nextKey = getSearchRouteKey(nextCtx);

    if (nextKey !== lastSearchRouteKey) {
      lastSearchRouteKey = nextKey;
      cachedCoords = undefined;
      state = {
        isSearchPage: isSearch,
        context: parseSearchContextFromUrl(href),
        trips: [],
        totalAvailableCount: null,
      };
    } else {
      state = {
        ...state,
        isSearchPage: isSearch,
        context: nextCtx,
      };
    }

    detectAuthModeFromDom();
    renderApp();

    if (
      isSearch &&
      nextCtx &&
      !nextCtx.searchCoordinates &&
      nextCtx.fromPlaceId &&
      nextCtx.toPlaceId
    ) {
      const targetKey = nextKey;
      void Promise.all([
        client.resolvePlaceCoordinates(nextCtx.fromPlaceId),
        client.resolvePlaceCoordinates(nextCtx.toPlaceId),
      ])
        .then(([dep, arr]) => {
          if (!dep || !arr || lastSearchRouteKey !== targetKey) return;
          cachedCoords = { departure: dep.coordinates, arrival: arr.coordinates };
          if (state.context && !state.context.searchCoordinates) {
            state = {
              ...state,
              context: { ...state.context, searchCoordinates: cachedCoords },
            };
            renderApp();
          }
        })
        .catch(() => {
          // Ignore if SSR/search_v9 resolves coordinates first or circuit breaker pauses
        });
    }
  }

  async function searchPlacesWithFallback(query: string): Promise<LocationSuggestion[]> {
    const countryCode = window.location.hostname.endsWith(".in") ? "in" : undefined;
    const viewbox = computeCorridorViewbox(state.context?.searchCoordinates);
    try {
      const nom = await options.geocodeNominatim(query, countryCode, viewbox);
      if (nom.length > 0) return nom;
    } catch {
      // Fall back to BlaBlaCar /location/suggestions
    }
    try {
      return await client.suggestLocations(query);
    } catch {
      return [];
    }
  }

  async function resolveSuggestionWithFallback(
    suggestion: LocationSuggestion
  ): Promise<{ name: string; coordinates: Coordinates } | null> {
    if (suggestion.coordinates) {
      return {
        name: suggestion.mainText || suggestion.address,
        coordinates: suggestion.coordinates,
      };
    }
    try {
      const resolved = await client.resolvePlaceCoordinates(suggestion.id);
      if (resolved) return resolved;
    } catch {
      // Fall through to Nominatim geocoder
    }
    const countryCode = window.location.hostname.endsWith(".in") ? "in" : undefined;
    const fallback = await options
      .geocodeNominatim(
        suggestion.address || suggestion.mainText,
        countryCode,
        computeCorridorViewbox(state.context?.searchCoordinates)
      )
      .catch(() => []);
    const first = fallback[0];
    if (!first?.coordinates) return null;
    return {
      name: suggestion.mainText || first.mainText,
      coordinates: first.coordinates,
    };
  }

  function renderApp() {
    render(
      h(App, {
        client,
        state,
        isOpen,
        inIncognito: options.inIncognito,
        onToggleOpen: (open: boolean) => {
          isOpen = open;
          renderApp();
        },
        onSyncTrips: syncTrips,
        onSearchPlaces: searchPlacesWithFallback,
        onResolvePlace: resolveSuggestionWithFallback,
        onOpenIncognito: options.onOpenIncognito,
      }),
      mountNode
    );
  }

  detectAuthModeFromDom();
  renderApp();

  return {
    handleUrlChanged,
    handleCapturedHeaders: (headers) => client.updateCapturedHeaders(headers),
    handleAuthMode: (authMode) => client.setAuthMode(authMode),
    handleSsrCache: (rawCache) => {
      const parsed = parseSsrCache(rawCache, webOrigin);
      if (!parsed) return;
      if (parsed.searchCoordinates) {
        cachedCoords = parsed.searchCoordinates;
      }
      state = {
        ...state,
        context: state.context
          ? {
              ...state.context,
              searchCoordinates: state.context.searchCoordinates ?? parsed.searchCoordinates,
              searchUuid: state.context.searchUuid ?? parsed.searchUuid,
              searchFlowUuid: state.context.searchFlowUuid ?? parsed.searchFlowUuid,
            }
          : null,
        trips: mergeTrips(state.trips, parsed.trips),
        totalAvailableCount: parsed.totalCount ?? state.totalAvailableCount,
      };
      detectAuthModeFromDom();
      renderApp();
    },
    handlePassiveApiResponse: (endpoint, url, payload) => {
      if (endpoint === "search_v9") {
        const parsed = parseSearchV9Response(
          payload,
          "search_v9",
          state.context ?? undefined,
          webOrigin
        );
        if (parsed.searchCoordinates) {
          cachedCoords = parsed.searchCoordinates;
        }
        state = {
          ...state,
          context: state.context
            ? {
                ...state.context,
                searchCoordinates: parsed.searchCoordinates ?? state.context.searchCoordinates,
                searchUuid: parsed.searchUuid ?? state.context.searchUuid,
                searchFlowUuid: parsed.searchFlowUuid ?? state.context.searchFlowUuid,
              }
            : null,
          trips: mergeTrips(state.trips, parsed.trips),
          totalAvailableCount: parsed.totalCount ?? state.totalAvailableCount,
        };
        renderApp();
      } else if (endpoint === "search_map") {
        const hasFacetQuery = /[?&]f(?:%5B|\[)/i.test(url);
        if (!hasFacetQuery) {
          const parsed = parseSearchMapResponse(payload, state.context ?? undefined, webOrigin);
          syncTrips(parsed.trips, parsed.totalCount || undefined);
        }
      } else if (endpoint === "ride_route") {
        try {
          const rideId = new URL(url).searchParams.get("rideId");
          if (rideId) {
            const route = parseRideRouteResponse(rideId, payload);
            if (route) void cache.putRoute(route);
          }
        } catch {
          // Ignore malformed URL
        }
      }
    },
    toggleOverlay: () => {
      if (state.isSearchPage) {
        isOpen = !isOpen;
        renderApp();
        return { ok: true, isOpen };
      }
      return { ok: false, reason: "Not on a BlaBlaCar search page" };
    },
    getStatusSnapshot: () => ({
      isSearchPage: state.isSearchPage,
      isOpen,
      tripsCount: state.trips.length,
      totalAvailableCount: state.totalAvailableCount,
      authMode: client.getHealth().authMode,
      fromLabel: state.context?.fromLabel,
      toLabel: state.context?.toLabel,
    }),
  };
}
